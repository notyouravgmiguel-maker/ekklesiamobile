// src/store/liveStores.ts
// Live Zustand stores with graceful fallback to local mock data

import { create } from 'zustand';
import { Sermon, ChurchEvent, BulletinItem, AppNotification, PrayerRequest, DailyDevotion, ChurchSettings } from '../types';
import { mockSermons } from '../mock/sermons';
import { mockEvents } from '../mock/events';
import { mockBulletin } from '../mock/bulletin';
import { mockPrayers, mockNotifications } from '../mock/cellGroups';
import * as api from '../services/endpoints';

// ==============================================================================
// 1. Sermons Store
// ==============================================================================
interface LiveSermonsState {
  sermons: Sermon[];
  isLoading: boolean;
  error: string | null;
  usingFallback: boolean;
  fetchSermons: (force?: boolean) => Promise<void>;
}

export const useLiveSermonsStore = create<LiveSermonsState>((set, get) => ({
  sermons: mockSermons,
  isLoading: false,
  error: null,
  usingFallback: true,

  fetchSermons: async (force = false) => {
    if (get().isLoading) return;
    if (!force && !get().usingFallback && get().sermons.length > 0) return;
    set({ isLoading: true, error: null });

    try {
      const liveData = await api.fetchSermons();
      if (liveData && liveData.length > 0) {
        set({ sermons: liveData, usingFallback: false, isLoading: false, error: null });
      } else {
        // Backend returned empty array - use mock data as fallback
        set({ sermons: mockSermons, usingFallback: true, isLoading: false, error: null });
      }
    } catch (err: any) {
      console.warn('[LiveSermonsStore] Live fetch failed, using fallback mock data:', err.message);
      set({
        sermons: mockSermons,
        usingFallback: true,
        isLoading: false,
        error: err.message || 'Could not connect to sermons server',
      });
    }
  },
}));

// ==============================================================================
// 2. Events Store
// ==============================================================================
interface LiveEventsState {
  events: ChurchEvent[];
  isLoading: boolean;
  error: string | null;
  usingFallback: boolean;
  fetchEvents: (force?: boolean) => Promise<void>;
  toggleRsvp: (id: string, status: 'going' | 'maybe' | 'none') => void;
  toggleReminder: (id: string) => void;
}

export const useLiveEventsStore = create<LiveEventsState>((set, get) => ({
  events: mockEvents,
  isLoading: false,
  error: null,
  usingFallback: true,

  fetchEvents: async (force = false) => {
    if (get().isLoading) return;
    if (!force && !get().usingFallback && get().events.length > 0) return;
    set({ isLoading: true, error: null });

    try {
      const liveData = await api.fetchEvents();
      if (liveData && liveData.length > 0) {
        set({ events: liveData, usingFallback: false, isLoading: false, error: null });
      } else {
        set({ events: mockEvents, usingFallback: true, isLoading: false, error: null });
      }
    } catch (err: any) {
      console.warn('[LiveEventsStore] Live fetch failed, using fallback mock data:', err.message);
      set({
        events: mockEvents,
        usingFallback: true,
        isLoading: false,
        error: err.message || 'Could not connect to events server',
      });
    }
  },

  toggleRsvp: (id, status) => {
    set((state) => ({
      events: state.events.map((e) => (e.id === id ? { ...e, rsvpStatus: status } : e)),
    }));
  },

  toggleReminder: (id) => {
    set((state) => ({
      events: state.events.map((e) => (e.id === id ? { ...e, reminderSet: !e.reminderSet } : e)),
    }));
  },
}));

// ==============================================================================
// 3. Bulletin Store
// ==============================================================================
interface LiveBulletinState {
  bulletin: BulletinItem | null;
  isLoading: boolean;
  error: string | null;
  usingFallback: boolean;
  fetchBulletin: () => Promise<void>;
}

export const useLiveBulletinStore = create<LiveBulletinState>((set, get) => ({
  bulletin: mockBulletin,
  isLoading: false,
  error: null,
  usingFallback: true,

  fetchBulletin: async () => {
    if (get().isLoading) return;
    set({ isLoading: true, error: null });

    try {
      const liveData = await api.fetchBulletin();
      if (liveData) {
        set({ bulletin: liveData, usingFallback: false, isLoading: false, error: null });
      } else {
        set({ bulletin: mockBulletin, usingFallback: true, isLoading: false, error: null });
      }
    } catch (err: any) {
      console.warn('[LiveBulletinStore] Live fetch failed, using fallback mock bulletin:', err.message);
      set({
        bulletin: mockBulletin,
        usingFallback: true,
        isLoading: false,
        error: err.message || 'Could not connect to bulletin server',
      });
    }
  },
}));

// ==============================================================================
// 4. Announcements / Notifications Store
// ==============================================================================
interface LiveAnnouncementsState {
  announcements: AppNotification[];
  isLoading: boolean;
  error: string | null;
  usingFallback: boolean;
  fetchAnnouncements: () => Promise<void>;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export const useLiveAnnouncementsStore = create<LiveAnnouncementsState>((set, get) => ({
  announcements: mockNotifications,
  isLoading: false,
  error: null,
  usingFallback: true,

  fetchAnnouncements: async () => {
    if (get().isLoading) return;
    set({ isLoading: true, error: null });

    try {
      const liveData = await api.fetchAnnouncements();
      if (liveData && liveData.length > 0) {
        set({ announcements: liveData, usingFallback: false, isLoading: false, error: null });
      } else {
        set({ announcements: mockNotifications, usingFallback: true, isLoading: false, error: null });
      }
    } catch (err: any) {
      console.warn('[LiveAnnouncementsStore] Live fetch failed, using fallback announcements:', err.message);
      set({
        announcements: mockNotifications,
        usingFallback: true,
        isLoading: false,
        error: err.message || 'Could not connect to notifications server',
      });
    }
  },

  markAsRead: (id: string) => {
    set((state) => ({
      announcements: state.announcements.map((a) => (a.id === id ? { ...a, isRead: true } : a)),
    }));
  },

  markAllAsRead: () => {
    set((state) => ({
      announcements: state.announcements.map((a) => ({ ...a, isRead: true })),
    }));
  },
}));

// ==============================================================================
// 5. Prayer Requests Store
// ==============================================================================
interface LivePrayerState {
  prayers: PrayerRequest[];
  isLoading: boolean;
  error: string | null;
  usingFallback: boolean;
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

export const useLivePrayerStore = create<LivePrayerState>((set, get) => ({
  prayers: mockPrayers,
  isLoading: false,
  error: null,
  usingFallback: true,

  fetchPrayers: async () => {
    if (get().isLoading) return;
    set({ isLoading: true, error: null });

    try {
      const liveData = await api.fetchPrayers();
      if (liveData && liveData.length > 0) {
        set({ prayers: liveData, usingFallback: false, isLoading: false, error: null });
      } else {
        set({ prayers: mockPrayers, usingFallback: true, isLoading: false, error: null });
      }
    } catch (err: any) {
      console.warn('[LivePrayerStore] Live fetch failed, using fallback mock prayers:', err.message);
      set({
        prayers: mockPrayers,
        usingFallback: true,
        isLoading: false,
        error: err.message || 'Could not connect to prayer server',
      });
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
      console.warn('[LivePrayerStore] Live submit failed, creating local fallback prayer:', err.message);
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

  incrementPrayedCount: async (id) => {
    // Optimistic UI update
    set((state) => ({
      prayers: state.prayers.map((p) =>
        p.id === id ? { ...p, prayedCount: p.prayedCount + 1 } : p
      ),
    }));

    try {
      await api.incrementPrayerCount(id);
    } catch (err: any) {
      console.warn('[LivePrayerStore] Could not sync prayer increment to backend:', err.message);
    }
  },
}));

// ==============================================================================
// 6. Daily Devotions Store (AI-Powered)
// ==============================================================================
const mockDevotionFallback: DailyDevotion = {
  id: 'devotion-today',
  date: new Date().toISOString().split('T')[0],
  dateFormatted: new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  title: 'Walking in Supernatural Favor',
  scriptureRef: 'Psalm 5:12',
  scriptureText: 'For You, O LORD, will bless the righteous; with favor You will surround him as with a shield.',
  message: "God's divine favor is not an accident—it is the tangible presence of God on your life that opens doors human effort could never budge. In Christ Chapel, we are reminded that favor surrounds us like a fortress shield. Today, approach every conversation, interview, workplace assignment, and family matter with the quiet confidence that Heaven goes ahead of you.",
  prayer: "Heavenly Father, I thank You that Your favor surrounds me today as a shield. Where others see obstacles, I see divine appointment. Bless Christ Chapel and everyone who calls upon Your name. In Jesus' name, Amen.",
  thoughtOfDay: 'Favor produces in a moment what labor cannot accomplish in a lifetime.',
  confession: 'I am surrounded by the favor of God. Goodness and mercy follow me today in all that I do.',
  aiInsights: 'Biblical Context: The shield referenced (tsinnah) was a full-body shield covering head to toe. Application: Whatever attempts to reach you today must first pass through God\'s shield of favor.',
  status: 'published',
};

interface LiveDevotionState {
  devotion: DailyDevotion | null;
  isLoading: boolean;
  error: string | null;
  usingFallback: boolean;
  fetchTodayDevotion: (date?: string) => Promise<void>;
}

export const useLiveDevotionStore = create<LiveDevotionState>((set, get) => ({
  devotion: mockDevotionFallback,
  isLoading: false,
  error: null,
  usingFallback: true,

  fetchTodayDevotion: async (date?: string) => {
    set({ isLoading: true, error: null });
    try {
      const live = await api.fetchDevotion(date);
      if (live && live.title) {
        set({ devotion: live, usingFallback: false, isLoading: false, error: null });
      } else {
        set({ devotion: mockDevotionFallback, usingFallback: true, isLoading: false });
      }
    } catch (err: any) {
      console.warn('[LiveDevotionStore] Fetch failed, using fallback:', err.message);
      set({ devotion: mockDevotionFallback, usingFallback: true, isLoading: false, error: err.message });
    }
  },
}));

// ==============================================================================
// 7. Church Settings Store (Christ Chapel Identity)
// ==============================================================================
export const useChurchSettingsStore = create<{
  settings: ChurchSettings;
  fetchSettings: () => Promise<void>;
}>((set) => ({
  settings: {
    churchName: 'Christ Chapel',
    churchFullName: 'Christ Chapel International Churches',
    appName: 'Ekklesia',
    currency: '₦',
    appPinEnabled: true,
    welcomeMessage: 'Welcome to Christ Chapel',
    tagline: 'Nurturing authentic disciples in deep community'
  },
  fetchSettings: async () => {
    try {
      const live = await api.fetchChurchSettings();
      if (live && live.churchName) {
        set({ settings: live });
      }
    } catch (e) {
      // Keep Christ Chapel defaults
    }
  }
}));

