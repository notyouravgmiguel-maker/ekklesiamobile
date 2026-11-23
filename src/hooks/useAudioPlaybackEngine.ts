import { useEffect, useRef } from 'react';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useAudioPlayerStore } from '../store/useAudioPlayerStore';
import { resolveMediaUrl } from '../services/endpoints';

export function useAudioPlaybackEngine() {
  const currentSermon = useAudioPlayerStore((s) => s.currentSermon);
  const isPlaying = useAudioPlayerStore((s) => s.isPlaying);
  const speed = useAudioPlayerStore((s) => s.speed);
  const volume = useAudioPlayerStore((s) => s.volume);
  const isMuted = useAudioPlayerStore((s) => s.isMuted);
  const positionSec = useAudioPlayerStore((s) => s.positionSec);
  const downloadedMap = useAudioPlayerStore((s) => s.downloadedMap);
  const updatePosition = useAudioPlayerStore((s) => s.updatePosition);
  const initPersistedData = useAudioPlayerStore((s) => s.initPersistedData);

  const playerRef = useRef<any>(null);
  const lastReportedSecRef = useRef(0);

  // Configure continuous background audio playback
  useEffect(() => {
    try {
      setAudioModeAsync({
        shouldPlayInBackground: true,
        playsInSilentMode: true,
        interruptionMode: 'doNotMix',
      }).catch((e) => {
        console.warn('Audio background mode notice:', e);
      });
    } catch (e) {
      console.warn('setAudioModeAsync error:', e);
    }
  }, []);

  // Initialize saved offline downloads & favorites on mount
  useEffect(() => {
    initPersistedData();
  }, [initPersistedData]);

  const rawSource =
    downloadedMap[currentSermon.id]?.localUri ||
    currentSermon.audioUrl ||
    currentSermon.audioAsset;

  const sourceUri = typeof rawSource === 'string' ? resolveMediaUrl(rawSource) : rawSource;

  // Create / recreate the real audio player when the sermon or source changes
  useEffect(() => {
    if (!sourceUri) {
      if (playerRef.current) {
        try {
          playerRef.current.pause();
          if (typeof playerRef.current.remove === 'function') playerRef.current.remove();
          else if (typeof playerRef.current.release === 'function') playerRef.current.release();
        } catch {}
        playerRef.current = null;
      }
      return;
    }

    let player: any = null;
    try {
      player = createAudioPlayer(sourceUri as any, {
        updateInterval: 500,
      });
    } catch (err) {
      console.warn('Audio player initialization notice:', err);
      return;
    }

    playerRef.current = player;
    lastReportedSecRef.current = 0;

    // Apply speed, volume, and mute settings to the new player
    try {
      if (typeof player.setPlaybackRate === 'function') {
        player.setPlaybackRate(speed);
      }
      player.muted = isMuted;
      player.volume = isMuted ? 0 : Math.min(1, Math.max(0, volume / 100));
    } catch {}

    // Resume from stored position (e.g. sermon progress)
    const resumeAt = Math.max(0, Math.round(positionSec));
    if (resumeAt > 0 && typeof player.seekTo === 'function') {
      player.seekTo(resumeAt).catch(() => {});
    }

    // Immediately start playback if store is in playing state
    if (isPlaying && typeof player.play === 'function') {
      try {
        player.play();
      } catch (err) {
        console.warn('Audio initial play notice:', err);
      }
    }

    // Set lock screen controls & persistent metadata for background playback
    if (typeof player.setActiveForLockScreen === 'function') {
      try {
        player.setActiveForLockScreen(true, {
          title: currentSermon.title || 'Church Sermon',
          artist: currentSermon.preacher || 'Christ Chapel',
          album: currentSermon.series || 'Sermons & Podcasts',
          artworkUrl: resolveMediaUrl(currentSermon.thumbnailUrl) || undefined,
        });
      } catch (err) {
        console.warn('setActiveForLockScreen notice:', err);
      }
    }

    const subscription = player.addListener('playbackStatusUpdate', (status: any) => {
      if (!status || typeof status.currentTime !== 'number') return;
      lastReportedSecRef.current = status.currentTime;
      updatePosition(
        status.currentTime,
        status.duration && status.duration > 0 ? status.duration : undefined
      );

      if (status.didJustFinish) {
        const state = useAudioPlayerStore.getState();
        if (state.isRepeat) {
          player.seekTo(0).then(() => player.play()).catch(() => {});
        } else {
          state.nextTrack();
        }
      }
    });

    return () => {
      subscription?.remove?.();
      try {
        player.pause();
        if (typeof player.remove === 'function') {
          player.remove();
        } else if (typeof player.release === 'function') {
          player.release();
        }
      } catch {}
      if (playerRef.current === player) playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSermon.id, sourceUri]);

  // Play / pause follows store state
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isPlaying) {
        player.play();
      } else {
        player.pause();
      }
    } catch (err) {
      console.warn('Audio play/pause notice:', err);
    }
  }, [isPlaying, currentSermon.id]);

  // Speed / volume / mute follow store state
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (typeof player.setPlaybackRate === 'function') {
        player.setPlaybackRate(speed);
      }
      player.muted = isMuted;
      player.volume = isMuted ? 0 : Math.min(1, Math.max(0, volume / 100));
    } catch {}
  }, [speed, volume, isMuted, currentSermon.id]);

  // User-initiated seeks update positionSec; push them into the real player.
  // Status updates keep lastReportedSecRef in sync, so only genuine jumps seek.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (Math.abs(positionSec - lastReportedSecRef.current) > 2.5) {
      player.seekTo(Math.max(0, Math.round(positionSec))).catch(() => {});
    }
  }, [positionSec]);

  // Sleep timer ticker (position now comes from real playback status)
  useEffect(() => {
    const interval = setInterval(() => {
      useAudioPlayerStore.getState().tickPlayback();
    }, 1000);
    return () => clearInterval(interval);
  }, []);
}
