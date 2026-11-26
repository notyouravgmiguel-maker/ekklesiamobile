import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, MapPin, Clock, Check, Bell, BellOff } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useEventsStore } from '../../store/useEventsStore';

const CATEGORIES = ['All', 'Service', 'Fellowship', 'Youth', 'Special'];

export default function EventsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { events, toggleRsvp, toggleReminder, fetchEvents } = useEventsStore();

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useFocusEffect(
    useCallback(() => {
      fetchEvents();
    }, [fetchEvents])
  );

  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = events.filter(
    (e) => activeCategory === 'All' || e.category === activeCategory
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Events</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Upcoming gatherings, outreaches &amp; fellowships
          </Text>
        </View>

        {/* Category Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveCategory(cat)}
                style={[
                  styles.catChip,
                  {
                    backgroundColor: isSelected ? colors.burgundy : colors.card,
                    borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Events Cards */}
        <View style={styles.eventsList}>
          {filtered.map((event) => {
            const isGoing = event.rsvpStatus === 'going';
            return (
              <TouchableOpacity
                key={event.id}
                style={[
                  styles.eventCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderSubdued,
                  },
                ]}
                onPress={() => router.push(`/events/${event.id}`)}
                activeOpacity={0.9}
              >
                <Image source={{ uri: event.imageUrl }} style={styles.cardImage} />

                <View style={styles.cardBody}>
                  <View style={styles.cardHeaderRow}>
                    <View style={[styles.categoryBadge, { backgroundColor: colors.burgundyLight }]}>
                      <Text style={[styles.categoryBadgeText, { color: colors.burgundy }]}>
                        {event.category.toUpperCase()}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleReminder(event.id);
                      }}
                      style={styles.reminderBtn}
                    >
                      {event.reminderSet ? (
                        <Bell size={18} color={colors.goldDark} />
                      ) : (
                        <BellOff size={18} color={colors.textTertiary} />
                      )}
                    </TouchableOpacity>
                  </View>

                  <Text style={[styles.eventTitle, { color: colors.textPrimary }]}>
                    {event.title}
                  </Text>

                  <View style={styles.detailRow}>
                    <Calendar size={14} color={colors.textSecondary} />
                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                      {event.dateStr}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Clock size={14} color={colors.textSecondary} />
                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                      {event.timeStr}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <MapPin size={14} color={colors.textSecondary} />
                    <Text style={[styles.detailText, { color: colors.textSecondary }]} numberOfLines={1}>
                      {event.location}
                    </Text>
                  </View>

                  {/* Card Actions */}
                  <View style={[styles.cardFooter, { borderTopColor: colors.borderSubdued }]}>
                    <TouchableOpacity
                      style={[
                        styles.rsvpButton,
                        {
                          backgroundColor: isGoing ? colors.burgundy : colors.cardSecondary,
                          borderColor: isGoing ? colors.burgundy : colors.border,
                        },
                      ]}
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleRsvp(event.id, isGoing ? 'none' : 'going');
                      }}
                    >
                      {isGoing && <Check size={14} color="#FFFFFF" style={{ marginRight: 4 }} />}
                      <Text
                        style={[
                          styles.rsvpButtonText,
                          { color: isGoing ? '#FFFFFF' : colors.textPrimary },
                        ]}
                      >
                        {isGoing ? 'Attending ✓' : 'RSVP'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.viewDetailsBtn}
                      onPress={() => router.push(`/events/${event.id}`)}
                    >
                      <Text style={[styles.viewDetailsText, { color: colors.goldDark }]}>
                        Details &gt;
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  categoriesContainer: {
    gap: 8,
    paddingBottom: 20,
  },
  catChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  eventsList: {
    gap: 20,
  },
  eventCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImage: {
    height: 140,
    width: '100%',
    backgroundColor: '#E6E0D8',
  },
  cardBody: {
    padding: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  reminderBtn: {
    padding: 4,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  detailText: {
    fontSize: 13,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  rsvpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  rsvpButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  viewDetailsBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  viewDetailsText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

