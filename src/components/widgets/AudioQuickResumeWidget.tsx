import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Play, Pause, Headphones, Check } from 'lucide-react-native';
import { useAudioPlayerStore } from '../../store/useAudioPlayerStore';
import { useAppTheme } from '../../theme/ThemeContext';

export function AudioQuickResumeWidget() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const {
    currentSermon,
    isPlaying,
    positionSec,
    durationSec,
    togglePlayPause,
    isDownloaded,
  } = useAudioPlayerStore();

  const isSaved = isDownloaded(currentSermon.id);
  const progressRatio = durationSec > 0 ? Math.min(positionSec / durationSec, 1) : 0;

  // Don't show if user hasn't actively started playback or selected a sermon
  if (!currentSermon || (!isPlaying && positionSec === 0)) {
    return null;
  }

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleOpenSermon = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/sermon/${currentSermon.id}`);
  };

  const handleToggle = (e: any) => {
    e.stopPropagation();
    togglePlayPause();
  };

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.borderSubdued,
        },
      ]}
      onPress={handleOpenSermon}
      activeOpacity={0.88}
    >
      <Image source={{ uri: currentSermon.thumbnailUrl }} style={styles.thumbnail} />

      <View style={styles.textWrap}>
        <View style={styles.tagRow}>
          <Headphones size={11} color={colors.goldDark} />
          <Text style={[styles.tagText, { color: colors.goldDark }]}>CONTINUE LISTENING</Text>
          {isSaved && (
            <View style={[styles.savedBadge, { backgroundColor: colors.goldLight }]}>
              <Check size={9} color={colors.goldDark} strokeWidth={3} />
              <Text style={[styles.savedText, { color: colors.goldDark }]}>Saved</Text>
            </View>
          )}
        </View>

        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {currentSermon.title}
        </Text>

        <View style={styles.progressRow}>
          <View style={[styles.progressBarTrack, { backgroundColor: colors.surface }]}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressRatio * 100}%`, backgroundColor: colors.burgundy },
              ]}
            />
          </View>
          <Text style={[styles.timeText, { color: colors.textTertiary }]}>
            {formatSec(positionSec)} / {formatSec(durationSec)}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.playBtn, { backgroundColor: colors.burgundy }]}
        onPress={handleToggle}
        activeOpacity={0.8}
      >
        {isPlaying ? (
          <Pause size={15} color="#FFFFFF" fill="#FFFFFF" />
        ) : (
          <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  thumbnail: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#E5DFD5',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  savedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    marginLeft: 4,
  },
  savedText: {
    fontSize: 9,
    fontWeight: '800',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  progressBarTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  timeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
