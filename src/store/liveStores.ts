// src/store/liveStores.ts
// Live Zustand stores with graceful fallback to local mock data

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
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

const SERMONS_CACHE_KEY = '@ekklesia_sermons_cache';

export const useLiveSermonsStore = create<LiveSermonsState>((set, get) => ({
  sermons: mockSermons,
  isLoading: false,
  error: null,
  usingFallback: true,

  fetchSermons: async (force = false) => {
    if (get().isLoading) return;
    if (!force && !get().usingFallback && get().sermons.length > 0) return;
    set({ isLoading: true, error: null });

    // Load locally saved sermons first for instant offline availability
    let cachedSermons: Sermon[] | null = null;
    try {
      const rawCache = await AsyncStorage.getItem(SERMONS_CACHE_KEY);
      if (rawCache) {
        const parsed = JSON.parse(rawCache);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedSermons = parsed;
          if (get().usingFallback) {
            set({ sermons: parsed, usingFallback: false });
          }
        }
      }
    } catch {}

    try {
      const liveData = await api.fetchSermons();
      if (liveData && liveData.length > 0) {
        await AsyncStorage.setItem(SERMONS_CACHE_KEY, JSON.stringify(liveData)).catch(() => {});
        set({ sermons: liveData, usingFallback: false, isLoading: false, error: null });
      } else if (cachedSermons) {
        set({ sermons: cachedSermons, usingFallback: false, isLoading: false, error: null });
      } else {
        set({ sermons: mockSermons, usingFallback: true, isLoading: false, error: null });
      }
    } catch (err: any) {
      console.warn('[LiveSermonsStore] Live fetch failed, checking local storage cache:', err.message);
      if (cachedSermons) {
        set({
          sermons: cachedSermons,
          usingFallback: false,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          sermons: mockSermons,
          usingFallback: true,
          isLoading: false,
          error: err.message || 'Could not connect to sermons server',
        });
      }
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
  toggleRsvp: (
    id: string,
    status: 'going' | 'maybe' | 'none',
    member?: { id?: string; name?: string }
  ) => Promise<{ confirmed: boolean; message: string; rsvpStatus: 'going' | 'maybe' | 'none' }>;
  toggleReminder: (id: string) => Promise<{ scheduled: boolean; message: string }>;
}

const RSVP_STORAGE_KEY = '@ekklesia_event_rsvps';
const REMINDER_STORAGE_KEY = '@ekklesia_event_reminders';

function parseEventStart(event: ChurchEvent): Date {
  const baseDate = event.eventDate ? new Date(`${event.eventDate}T09:00:00`) : new Date(Date.now() + 86400000);
  if (isNaN(baseDate.getTime())) return new Date(Date.now() + 86400000);

  const timeMatch = (event.timeStr || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const mins = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const ampm = (timeMatch[3] || '').toUpperCase();
    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
    baseDate.setHours(hours, mins, 0, 0);
  }
  return baseDate;
}

async function scheduleEventNotification(event: ChurchEvent): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new window.Notification(`Reminder Set: ${event.title}`, {
          body: `${event.dateStr} at ${event.timeStr} • ${event.location}`,
        });
      }
      return true;
    }

    const { status } = await Notifications.getPermissionsAsync();
    let finalStatus = status;
    if (status !== 'granted') {
      const req = await Notifications.requestPermissionsAsync();
      finalStatus = req.status;
    }
    if (finalStatus !== 'granted') return false;

    const eventStart = parseEventStart(event);
    const remindAt = new Date(eventStart.getTime() - 60 * 60 * 1000); // 1 hour before
    const triggerDate = remindAt.getTime() > Date.now() + 5000 ? remindAt : new Date(Date.now() + 5000);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming: ${event.title}`,
        body: `Starts at ${event.timeStr} • ${event.location}`,
        data: { eventId: event.id },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
    return true;
  } catch (err) {
    console.warn('[EventReminder] Notification scheduling note:', err);
    return false;
  }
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

    let savedRsvps: Record<string, 'going' | 'maybe' | 'none'> = {};
    let savedReminders: Record<string, boolean> = {};
    try {
      const rRaw = await AsyncStorage.getItem(RSVP_STORAGE_KEY);
      if (rRaw) savedRsvps = JSON.parse(rRaw);
      const remRaw = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);
      if (remRaw) savedReminders = JSON.parse(remRaw);
    } catch {}

    try {
      const liveData = await api.fetchEvents();
      if (liveData && liveData.length > 0) {
        const merged = liveData.map((e) => ({
          ...e,
          rsvpStatus: savedRsvps[e.id] || e.rsvpStatus || 'none',
          reminderSet: savedReminders[e.id] ?? e.reminderSet ?? false,
        }));
        set({ events: merged, usingFallback: false, isLoading: false, error: null });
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

  toggleRsvp: async (id, status, member) => {
    const target = get().events.find((e) => e.id === id);
    const shouldRemind = status === 'going';

    // Optimistic update
    set((state) => ({
      events: state.events.map((e) =>
        e.id === id
          ? { ...e, rsvpStatus: status, reminderSet: shouldRemind ? true : e.reminderSet }
          : e
      ),
    }));

    try {
      const rRaw = await AsyncStorage.getItem(RSVP_STORAGE_KEY);
      const map = rRaw ? JSON.parse(rRaw) : {};
      map[id] = status;
      await AsyncStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(map));

      if (shouldRemind && target) {
        const remRaw = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);
        const remMap = remRaw ? JSON.parse(remRaw) : {};
        remMap[id] = true;
        await AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(remMap));
        scheduleEventNotification(target).catch(() => {});
      }
    } catch {}

    try {
      const res = await api.rsvpEvent({
        eventId: id,
        status,
        memberId: member?.id,
        memberName: member?.name,
      });
      return {
        confirmed: !!res.success,
        message: res.message || (status === 'going' ? 'RSVP Confirmed & reminder set!' : 'RSVP updated.'),
        rsvpStatus: res.rsvpStatus || status,
      };
    } catch {
      return {
        confirmed: true,
        message:
          status === 'going'
            ? `RSVP saved for ${target?.title || 'this event'} & reminder set!`
            : 'RSVP cancelled.',
        rsvpStatus: status,
      };
    }
  },

  toggleReminder: async (id) => {
    const target = get().events.find((e) => e.id === id);
    const nextVal = !(target?.reminderSet ?? false);

    set((state) => ({
      events: state.events.map((e) => (e.id === id ? { ...e, reminderSet: nextVal } : e)),
    }));

    try {
      const remRaw = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);
      const remMap = remRaw ? JSON.parse(remRaw) : {};
      remMap[id] = nextVal;
      await AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(remMap));
    } catch {}

    if (nextVal && target) {
      const ok = await scheduleEventNotification(target);
      return {
        scheduled: true,
        message: ok
          ? `Reminder scheduled 1 hour before ${target.title}!`
          : `Reminder saved for ${target.title}.`,
      };
    }

    return {
      scheduled: false,
      message: 'Event reminder turned off.',
    };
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

