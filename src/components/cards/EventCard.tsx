import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Calendar, ChevronRight } from 'lucide-react-native';
import { ChurchEvent } from '../../types';
import { useAppTheme } from '../../theme/ThemeContext';

interface EventCardProps {
  event: ChurchEvent;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const router = useRouter();
  const { colors } = useAppTheme();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.borderSubdued,
        },
      ]}
      onPress={() => router.push(`/events/${event.id}`)}
      activeOpacity={0.85}
    >
      {event.imageUrl ? (
        <Image source={{ uri: event.imageUrl }} style={styles.thumbImage} resizeMode="cover" />
      ) : (
        <View style={[styles.iconWrapper, { backgroundColor: colors.burgundyLight }]}>
          <Calendar size={18} color={colors.burgundy} />
        </View>
      )}

      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {event.title}
        </Text>
        <Text style={[styles.time, { color: colors.textSecondary }]}>
          {event.dateStr} • {event.timeStr}
        </Text>
      </View>

      <ChevronRight size={18} color={colors.textTertiary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: {
    width: 42,
    height: 42,
    borderRadius: 10,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  time: {
    fontSize: 12,
    marginTop: 3,
  },
});

