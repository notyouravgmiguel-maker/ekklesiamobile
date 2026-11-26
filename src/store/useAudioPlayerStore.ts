import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { Sermon } from '../types';
import { useLiveSermonsStore } from './liveStores';
import { resolveMediaUrl } from '../services/endpoints';

const DEFAULT_DATABASE_SERMON: Sermon = {
  id: '1',
  title: 'Walking in Divine Purpose',
  preacher: 'Pastor Tunde Adeyemi',
  date: 'Sunday, 8 Nov 2026',
  durationMinutes: 45,
  series: 'Divine Alignment',
  scripture: 'Romans 8:28-30',
  audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  thumbnailUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
  summary: 'Discovering the undeniable call of God upon your everyday decisions.',
  outline: ['1. Divine origin of your assignment', '2. Sensitivity to the Holy Spirit', '3. Courage to release the familiar'],
  isFeatured: true,
  isDownloaded: false,
  isFavorite: false,
};

function getAvailableSermons(): Sermon[] {
  try {
    const live = useLiveSermonsStore.getState().sermons;
    if (live && live.length > 0) {
      return live;
    }
  } catch (_e) {}
  return [DEFAULT_DATABASE_SERMON];
}

const DOWNLOADS_STORAGE_KEY = '@ekklesia_downloaded_sermons';
const FAVORITES_STORAGE_KEY = '@ekklesia_favorite_sermons';
const NOTES_STORAGE_KEY = '@ekklesia_sermon_notes';
const PROGRESS_STORAGE_KEY = '@ekklesia_sermon_progress';

interface DownloadedItem {
  sermonId: string;
  localUri?: string;
  downloadedAt: string;
}

interface AudioPlayerState {
  currentSermon: Sermon;
  isPlaying: boolean;
  positionSec: number;
  durationSec: number;
  speed: number;
  volume: number; // 0 to 100
  isMuted: boolean;
  sleepTimerMinutes: number | null;
  sleepTimerSecondsLeft: number | null;
  isMiniPlayerVisible: boolean;
  queue: Sermon[];
  isRepeat: boolean;
  isShuffle: boolean;
  userNotes: Record<string, string>;
  downloadedMap: Record<string, DownloadedItem>;
  favoriteIds: string[];
  downloadingIds: Record<string, boolean>;

  // Actions
  initPersistedData: () => Promise<void>;
  playSermon: (sermon: Sermon) => void;
  togglePlayPause: () => void;
  seekTo: (sec: number) => void;
  seekRelative: (offsetSec: number) => void;
  setSpeed: (speed: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  setSleepTimer: (minutes: number | null) => void;
  nextTrack: () => void;
  previousTrack: () => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  toggleFavorite: (sermonId: string) => void;
  toggleDownload: (sermonOrId: Sermon | string) => Promise<void>;
  isDownloaded: (sermonId: string) => boolean;
  saveNote: (sermonId: string, note: string) => void;
  dismissMiniPlayer: () => void;
  tickPlayback: () => void;
  updatePosition: (sec: number, duration?: number) => void;
}

const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(style).catch(() => {});
  }
};

export const useAudioPlayerStore = create<AudioPlayerState>((set, get) => ({
  currentSermon: DEFAULT_DATABASE_SERMON,
  isPlaying: false,
  positionSec: 0,
  durationSec: 2700,
  speed: 1.0,
  volume: 85,
  isMuted: false,
  sleepTimerMinutes: null,
  sleepTimerSecondsLeft: null,
  isMiniPlayerVisible: false,
  queue: [],
  isRepeat: false,
  isShuffle: false,
  userNotes: {
    '1': 'Walking in Divine Purpose: Discovering the undeniable call of God upon your everyday decisions.',
  },
  downloadedMap: {},
  favoriteIds: ['1'],
  downloadingIds: {},

  initPersistedData: async () => {
    try {
      const [savedDownloads, savedFavs, savedNotes] = await Promise.all([
        AsyncStorage.getItem(DOWNLOADS_STORAGE_KEY),
        AsyncStorage.getItem(FAVORITES_STORAGE_KEY),
        AsyncStorage.getItem(NOTES_STORAGE_KEY),
      ]);
      if (savedDownloads) {
        set({ downloadedMap: JSON.parse(savedDownloads) });
      }
      if (savedFavs) {
        set({ favoriteIds: JSON.parse(savedFavs) });
      }
      if (savedNotes) {
        set((state) => ({ userNotes: { ...state.userNotes, ...JSON.parse(savedNotes) } }));
      }
    } catch (e) {
      console.warn('Failed loading persisted audio data', e);
    }
  },

  playSermon: (sermon: Sermon) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const available = getAvailableSermons();
    const otherSermons = available.filter((s) => s.id !== sermon.id);
    const { downloadedMap, favoriteIds } = get();
    const enriched: Sermon = {
      ...sermon,
      isDownloaded: !!downloadedMap[sermon.id],
      isFavorite: favoriteIds.includes(sermon.id),
    };

    set({
      currentSermon: enriched,
      isPlaying: true,
      positionSec: sermon.playProgressSeconds || 0,
      durationSec: sermon.durationSeconds || (sermon.durationMinutes ? sermon.durationMinutes * 60 : 180),
      isMiniPlayerVisible: true,
      queue: otherSermons,
    });
  },

  togglePlayPause: () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    set((state) => ({ isPlaying: !state.isPlaying }));
  },

  seekTo: (sec: number) => {
    const { durationSec } = get();
    const clamped = Math.max(0, Math.min(Math.round(sec), durationSec));
    set({ positionSec: clamped });
  },

  seekRelative: (offsetSec: number) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    const { positionSec, durationSec } = get();
    const target = Math.max(0, Math.min(positionSec + offsetSec, durationSec));
    set({ positionSec: target });
  },

  setSpeed: (newSpeed: number) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    set({ speed: newSpeed });
  },

  setVolume: (vol: number) => {
    const clamped = Math.max(0, Math.min(vol, 100));
    set({ volume: clamped, isMuted: clamped === 0 });
  },

  toggleMute: () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    set((state) => ({ isMuted: !state.isMuted }));
  },

  setSleepTimer: (minutes: number | null) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    set({
      sleepTimerMinutes: minutes,
      sleepTimerSecondsLeft: minutes ? minutes * 60 : null,
    });
  },

  nextTrack: () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    const { queue, currentSermon, downloadedMap, favoriteIds } = get();
    if (queue.length > 0) {
      const next = queue[0];
      const remainingQueue = queue.slice(1);
      const enrichedNext: Sermon = {
        ...next,
        isDownloaded: !!downloadedMap[next.id],
        isFavorite: favoriteIds.includes(next.id),
      };
      set({
        currentSermon: enrichedNext,
        isPlaying: true,
        positionSec: 0,
        durationSec: (next.durationMinutes || 45) * 60,
        queue: [...remainingQueue, currentSermon],
      });
    } else {
      const available = getAvailableSermons();
      if (available.length <= 1) {
        // Single database sermon - replay from start
        set({ positionSec: 0, isPlaying: true });
        return;
      }
      const currIdx = available.findIndex((s) => s.id === currentSermon.id);
      const nextSermon = available[(currIdx + 1) % available.length];
      const enrichedNext: Sermon = {
        ...nextSermon,
        isDownloaded: !!downloadedMap[nextSermon.id],
        isFavorite: favoriteIds.includes(nextSermon.id),
      };
      set({
        currentSermon: enrichedNext,
        isPlaying: true,
        positionSec: 0,
        durationSec: (nextSermon.durationMinutes || 45) * 60,
        queue: available.filter((s) => s.id !== nextSermon.id),
      });
    }
  },

  previousTrack: () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    const { positionSec, queue, currentSermon, downloadedMap, favoriteIds } = get();
    if (positionSec > 5) {
      set({ positionSec: 0 });
    } else if (queue.length > 0) {
      const last = queue[queue.length - 1];
      const enrichedLast: Sermon = {
        ...last,
        isDownloaded: !!downloadedMap[last.id],
        isFavorite: favoriteIds.includes(last.id),
      };
      set({
        currentSermon: enrichedLast,
        isPlaying: true,
        positionSec: 0,
        durationSec: (last.durationMinutes || 45) * 60,
        queue: [currentSermon, ...queue.slice(0, queue.length - 1)],
      });
    } else {
      const available = getAvailableSermons();
      if (available.length <= 1) {
        set({ positionSec: 0, isPlaying: true });
        return;
      }
      const currIdx = available.findIndex((s) => s.id === currentSermon.id);
      const prevIdx = (currIdx - 1 + available.length) % available.length;
      const prevSermon = available[prevIdx];
      const enrichedPrev: Sermon = {
        ...prevSermon,
        isDownloaded: !!downloadedMap[prevSermon.id],
        isFavorite: favoriteIds.includes(prevSermon.id),
      };
      set({
        currentSermon: enrichedPrev,
        isPlaying: true,
        positionSec: 0,
        durationSec: (prevSermon.durationMinutes || 45) * 60,
        queue: available.filter((s) => s.id !== prevSermon.id),
      });
    }
  },

  toggleRepeat: () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    set((state) => ({ isRepeat: !state.isRepeat }));
  },

  toggleShuffle: () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    set((state) => ({ isShuffle: !state.isShuffle }));
  },

  toggleFavorite: (sermonId: string) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const { favoriteIds, currentSermon } = get();
    const isFav = favoriteIds.includes(sermonId);
    const updated = isFav ? favoriteIds.filter((id) => id !== sermonId) : [...favoriteIds, sermonId];

    set({
      favoriteIds: updated,
      currentSermon:
        currentSermon.id === sermonId
          ? { ...currentSermon, isFavorite: !isFav }
          : currentSermon,
    });

    AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
  },

  isDownloaded: (sermonId: string) => {
    return !!get().downloadedMap[sermonId];
  },

  toggleDownload: async (sermonOrId: Sermon | string) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    const sermon =
      typeof sermonOrId === 'string'
        ? getAvailableSermons().find((s) => s.id === sermonOrId) || get().currentSermon
        : sermonOrId;
    const { downloadedMap, currentSermon, downloadingIds } = get();
    const isCurrentlyDownloaded = !!downloadedMap[sermon.id];

    if (isCurrentlyDownloaded) {
      // Remove download
      const copy = { ...downloadedMap };
      const item = copy[sermon.id];
      delete copy[sermon.id];

      // Try deleting local file if exists
      if (item?.localUri && Platform.OS !== 'web') {
        try {
          const file = new File(item.localUri);
          await file.delete();
        } catch {}
      }

      set({
        downloadedMap: copy,
        currentSermon:
          currentSermon.id === sermon.id
            ? { ...currentSermon, isDownloaded: false }
            : currentSermon,
      });

      await AsyncStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(copy));
      triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }

    // Start download
    set({ downloadingIds: { ...downloadingIds, [sermon.id]: true } });

    try {
      let savedUri: string | undefined = undefined;
      const downloadUrl = resolveMediaUrl(sermon.audioUrl);

      if (Platform.OS !== 'web' && !sermon.audioAsset) {
        if (!downloadUrl) {
          throw new Error('No sermon audio URL available to download.');
        }
        const targetFile = new File(Paths.document, `sermon-${sermon.id}.mp3`);
        const downloaded = await File.downloadFileAsync(downloadUrl, targetFile, {
          idempotent: true,
        });
        savedUri = downloaded.uri;
      } else if (Platform.OS === 'web' && downloadUrl && typeof caches !== 'undefined') {
        try {
          const cache = await caches.open('ekklesia-sermons-v1');
          await cache.add(downloadUrl);
          savedUri = downloadUrl;
        } catch {
          savedUri = downloadUrl;
        }
      }

      const updatedDownloads: Record<string, DownloadedItem> = {
        ...get().downloadedMap,
        [sermon.id]: {
          sermonId: sermon.id,
          localUri: savedUri,
          downloadedAt: new Date().toISOString(),
        },
      };

      set({
        downloadedMap: updatedDownloads,
        downloadingIds: { ...get().downloadingIds, [sermon.id]: false },
        currentSermon:
          currentSermon.id === sermon.id
            ? { ...currentSermon, isDownloaded: true }
            : currentSermon,
      });

      await AsyncStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(updatedDownloads));
      triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
    } catch (e) {
      console.error('Failed saving sermon offline', e);
      set({ downloadingIds: { ...get().downloadingIds, [sermon.id]: false } });
    }
  },

  saveNote: (sermonId: string, note: string) => {
    set((state) => {
      const updatedNotes = {
        ...state.userNotes,
        [sermonId]: note,
      };
      AsyncStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updatedNotes)).catch(() => {});
      return { userNotes: updatedNotes };
    });
  },

  dismissMiniPlayer: () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    set({ isMiniPlayerVisible: false, isPlaying: false });
  },

  updatePosition: (sec: number, duration?: number) => {
    set((state) => ({
      positionSec: Math.round(sec),
      durationSec: duration ? Math.round(duration) : state.durationSec,
    }));
  },

  tickPlayback: () => {
    const state = get();
    if (!state.isPlaying) return;

    // Sleep timer countdown (position/duration come from the real player)
    if (state.sleepTimerSecondsLeft !== null) {
      if (state.sleepTimerSecondsLeft <= 1) {
        set({
          isPlaying: false,
          sleepTimerMinutes: null,
          sleepTimerSecondsLeft: null,
        });
      } else {
        set({ sleepTimerSecondsLeft: state.sleepTimerSecondsLeft - 1 });
      }
    }
  },
}));
