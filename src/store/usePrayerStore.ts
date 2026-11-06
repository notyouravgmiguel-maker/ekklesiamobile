import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PrayerRequest } from '../types';
import { mockPrayers } from '../mock/cellGroups';

interface PrayerState {
  prayers: PrayerRequest[];
  submitPrayer: (data: { title: string; details: string; isAnonymous: boolean; isConfidential: boolean }) => void;
  incrementPrayedCount: (id: string) => void;
}

export const usePrayerStore = create<PrayerState>()(
  persist(
    (set) => ({
      prayers: mockPrayers,

      submitPrayer: (data) => {
        const newPrayer: PrayerRequest = {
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
          prayers: [newPrayer, ...state.prayers],
        }));
      },

      incrementPrayedCount: (id) => {
        set((state) => ({
          prayers: state.prayers.map((p) =>
            p.id === id ? { ...p, prayedCount: p.prayedCount + 1 } : p
          ),
        }));
      },
    }),
    {
      name: '@ekklesia_prayers_store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

