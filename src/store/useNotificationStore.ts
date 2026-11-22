import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppNotification } from '../types';
import { mockNotifications } from '../mock/cellGroups';
import * as api from '../services/endpoints';
import { PushNotificationService } from '../services/notifications';

interface NotificationState {
  notifications: AppNotification[];
  isLoading: boolean;
  usingFallback: boolean;
  preferences: {
    announcements: boolean;
    serviceReminders: boolean;
    sermonReleases: boolean;
    dailyDevotionReminder: boolean;
    eveningBibleReminder: boolean;
    givingReceipts: boolean;
    dutyReminders: boolean;
    birthdayGreetings: boolean;
    quietHours: boolean;
  };

  // Actions
  fetchLiveAnnouncements: () => Promise<void>;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  togglePreference: (key: keyof NotificationState['preferences']) => void;
  unreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: mockNotifications,
      isLoading: false,
      usingFallback: true,
      preferences: {
        announcements: true,
        serviceReminders: true,
        sermonReleases: true,
        dailyDevotionReminder: true,
        eveningBibleReminder: true,
        givingReceipts: true,
        dutyReminders: true,
        birthdayGreetings: true,
        quietHours: false,
      },

      fetchLiveAnnouncements: async () => {
        set({ isLoading: true });
        try {
          let live = await api.fetchNotifications();
          if (!live || live.length === 0) {
            live = await api.fetchAnnouncements();
          }

          if (live && live.length > 0) {
            // Check for brand-new incoming notifications to pop outside the app
            const existingIds = new Set(get().notifications.map((n) => n.id));
            const brandNew = live.filter((n) => !existingIds.has(n.id) && !n.isRead);
            if (brandNew.length > 0) {
              for (const item of brandNew.slice(0, 2)) {
                PushNotificationService.showSystemNotification(item.title, item.message);
              }
            }

            // Preserve local isRead status where possible
            const existingMap = new Map(get().notifications.map((n) => [n.id, n.isRead]));
            const merged = live.map((n) => ({
              ...n,
              isRead: existingMap.has(n.id) ? existingMap.get(n.id)! : n.isRead,
            }));
            set({ notifications: merged, usingFallback: false, isLoading: false });
          } else {
            set({ usingFallback: true, isLoading: false });
          }
        } catch (err) {
          console.warn('[useNotificationStore] Falling back to local announcements:', err);
          set({ usingFallback: true, isLoading: false });
        }
      },

      markAsRead: (id: string) => {
        api.markNotificationRead(id).catch(() => {});
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
        }));
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        }));
      },

      deleteNotification: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      togglePreference: (key) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            [key]: !state.preferences[key],
          },
        }));
      },

      unreadCount: () => {
        return get().notifications.filter((n) => !n.isRead).length;
      },
    }),
    {
      name: '@ekklesia_notifications_store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
