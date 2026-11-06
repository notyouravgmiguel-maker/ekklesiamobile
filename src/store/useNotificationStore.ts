import { create } from 'zustand';
import { AppNotification } from '../types';
import { mockNotifications } from '../mock/cellGroups';

interface NotificationState {
  notifications: AppNotification[];
  preferences: {
    announcements: boolean;
    serviceReminders: boolean;
    sermonReleases: boolean;
    givingReceipts: boolean;
    dutyReminders: boolean;
    birthdayGreetings: boolean;
    quietHours: boolean;
  };

  // Actions
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  togglePreference: (key: keyof NotificationState['preferences']) => void;
  unreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: mockNotifications,
  preferences: {
    announcements: true,
    serviceReminders: true,
    sermonReleases: true,
    givingReceipts: true,
    dutyReminders: true,
    birthdayGreetings: true,
    quietHours: false,
  },

  markAsRead: (id: string) => {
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
}));

