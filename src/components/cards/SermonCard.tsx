import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Play, Download, Check } from 'lucide-react-native';
import { Sermon } from '../../types';
import { useAudioPlayerStore } from '../../store/useAudioPlayerStore';
import { useAppTheme } from '../../theme/ThemeContext';

interface SermonCardProps {
  sermon: Sermon;
  compact?: boolean;
}

export const SermonCard: React.FC<SermonCardProps> = ({ sermon, compact = false }) => {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { playSermon, toggleDownload, isDownloaded, downloadingIds } = useAudioPlayerStore();

  const isItemDownloaded = isDownloaded(sermon.id);
  const isItemDownloading = !!downloadingIds[sermon.id];

  const handlePress = () => {
    playSermon(sermon);
    router.push(`/sermon/${sermon.id}`);
  };

  const handleDownload = (e: any) => {
    e.stopPropagation();
    toggleDownload(sermon);
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.borderSubdued,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.88}
    >
      <Image source={{ uri: sermon.thumbnailUrl }} style={styles.thumbnail} />

      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {sermon.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
          {sermon.preacher}{sermon.durationMinutes > 0 ? ` • ${sermon.durationMinutes} min` : ''}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[
            styles.downloadBtn,
            {
              backgroundColor: isItemDownloaded ? colors.goldLight : colors.cardSecondary,
            },
          ]}
          onPress={handleDownload}
          disabled={isItemDownloading}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          {isItemDownloading ? (
            <ActivityIndicator size="small" color={colors.burgundy} />
          ) : isItemDownloaded ? (
            <Check size={14} color={colors.goldDark} strokeWidth={2.5} />
          ) : (
            <Download size={14} color={colors.textSecondary} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.playButton, { backgroundColor: colors.burgundy }]}
          onPress={handlePress}
          activeOpacity={0.8}
        >
          <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#E5DFD5',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  downloadBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
