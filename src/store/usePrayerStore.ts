import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PrayerRequest } from '../types';
import { mockPrayers } from '../mock/cellGroups';
import * as api from '../services/endpoints';

interface PrayerState {
  prayers: PrayerRequest[];
  isLoading: boolean;
  usingFallback: boolean;
  error: string | null;

  fetchPrayers: () => Promise<void>;
  submitPrayer: (data: {
    title: string;
    details: string;
    isAnonymous: boolean;
    isConfidential: boolean;
    memberId?: number;
  }) => Promise<void>;
  incrementPrayedCount: (id: string) => Promise<void>;
}

export const usePrayerStore = create<PrayerState>()(
  persist(
    (set, get) => ({
      prayers: mockPrayers,
      isLoading: false,
      usingFallback: true,
      error: null,

      fetchPrayers: async () => {
        set({ isLoading: true, error: null });
        try {
          const liveData = await api.fetchPrayers();
          if (liveData && liveData.length > 0) {
            set({ prayers: liveData, usingFallback: false, isLoading: false });
          } else {
            set({ usingFallback: true, isLoading: false });
          }
        } catch (err: any) {
          console.warn('[usePrayerStore] Backend unreachable, using fallback:', err.message);
          set({ usingFallback: true, isLoading: false, error: err.message });
        }
      },

      submitPrayer: async (data) => {
        try {
          const newPrayer = await api.submitPrayerRequest(data);
          set((state) => ({
            prayers: [newPrayer, ...state.prayers],
            usingFallback: false,
          }));
        } catch (err: any) {
          console.warn('[usePrayerStore] Live submit failed, saving local prayer request:', err.message);
          const fallbackPrayer: PrayerRequest = {
            id: `prayer-${Date.now()}`,
            title: data.title,
            details: data.details,
            dateSubmitted: 'Today',
            isAnonymous: data.isAnonymous,
            isConfidential: data.isConfidential,
            prayedCount: 1,
            hasPastorPrayed: false,
          };
          set((state) => ({
            prayers: [fallbackPrayer, ...state.prayers],
          }));
        }
      },

      incrementPrayedCount: async (id: string) => {
        // Optimistic UI update
        set((state) => ({
          prayers: state.prayers.map((p) =>
            p.id === id ? { ...p, prayedCount: p.prayedCount + 1 } : p
          ),
        }));

        try {
          await api.incrementPrayerCount(id);
        } catch (err: any) {
          console.warn('[usePrayerStore] Failed to sync increment:', err.message);
        }
      },
    }),
    {
      name: '@ekklesia_prayers_store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
