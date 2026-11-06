import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Play, Pause, X, RotateCcw, SkipForward } from 'lucide-react-native';
import { useAudioPlayerStore } from '../../store/useAudioPlayerStore';
import { useAppTheme } from '../../theme/ThemeContext';

export const MiniPlayer: React.FC = () => {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const {
    currentSermon,
    isPlaying,
    positionSec,
    durationSec,
    togglePlayPause,
    seekRelative,
    nextTrack,
    isMiniPlayerVisible,
    dismissMiniPlayer,
  } = useAudioPlayerStore();

  if (!isMiniPlayerVisible || !currentSermon) {
    return null;
  }

  const progress = durationSec > 0 ? (positionSec / durationSec) * 100 : 0;

  const handleOpenFullPlayer = () => {
    router.push(`/sermon/${currentSermon.id}`);
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: isDark ? 'rgba(36, 26, 32, 0.92)' : 'rgba(255, 255, 255, 0.92)',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)',
        },
      ]}
    >
      {/* Hairline Progress track at top of capsule */}
      <View style={[styles.progressTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}>
        <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: colors.accent }]} />
      </View>

      <TouchableOpacity
        style={styles.container}
        onPress={handleOpenFullPlayer}
        activeOpacity={0.85}
      >
        <Image source={{ uri: currentSermon.thumbnailUrl }} style={styles.thumbnail} />

        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {currentSermon.title}
          </Text>
          <Text style={[styles.preacher, { color: colors.textSecondary }]} numberOfLines={1}>
            {currentSermon.preacher}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.rewindBtn}
            onPress={(e) => {
              e.stopPropagation();
              seekRelative(-15);
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <RotateCcw size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playButton, { backgroundColor: colors.burgundy }]}
            onPress={(e) => {
              e.stopPropagation();
              togglePlayPause();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {isPlaying ? (
              <Pause size={16} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rewindBtn}
            onPress={(e) => {
              e.stopPropagation();
              nextTrack();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <SkipForward size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.closeButton}
            onPress={(e) => {
              e.stopPropagation();
              dismissMiniPlayer();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={15} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
    ...(Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        } as any)
      : {}),
  },
  progressTrack: {
    height: 2.5,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 10,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  preacher: {
    fontSize: 11,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rewindBtn: {
    padding: 6,
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    padding: 6,
    marginLeft: 2,
  },
});
