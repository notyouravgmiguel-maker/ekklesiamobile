import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as NativeCalendar from 'expo-calendar';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Share2,
  CalendarPlus,
  Check,
  Bell,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useEventsStore } from '../../store/useEventsStore';
import { useAuthStore } from '../../store/useAuthStore';
import { mockEvents } from '../../mock/events';
import { BrandFooter } from '../../components/common/BrandFooter';

function parseEventDateTime(eventDate?: string, timeStr?: string): Date {
  const base = eventDate ? new Date(`${eventDate}T09:00:00`) : new Date(Date.now() + 86400000);
  const start = isNaN(base.getTime()) ? new Date(Date.now() + 86400000) : base;
  const match = (timeStr || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (match) {
    let hours = parseInt(match[1], 10);
    const mins = match[2] ? parseInt(match[2], 10) : 0;
    const ampm = (match[3] || '').toUpperCase();
    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
    start.setHours(hours, mins, 0, 0);
  }
  return start;
}

export default function EventDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors } = useAppTheme();
  const { user } = useAuthStore();
  const { events, toggleRsvp, toggleReminder } = useEventsStore();

  const [bannerMsg, setBannerMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const [isRsvpLoading, setIsRsvpLoading] = useState(false);

  const event = events.find((e) => e.id === id) || mockEvents[0];
  const isGoing = event.rsvpStatus === 'going';
  const isReminderSet = !!event.reminderSet;

  const showBanner = (text: string, isError = false) => {
    setBannerMsg({ text, isError });
    setTimeout(() => setBannerMsg(null), 4000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: event.title,
        message: `Join me at ${event.title}!\nDate: ${event.dateStr} at ${event.timeStr}\nVenue: ${event.location}\nSee you there!`,
      });
    } catch {}
  };

  const handleRsvp = async () => {
    if (isRsvpLoading) return;
    setIsRsvpLoading(true);
    try {
      const result = await toggleRsvp(event.id, isGoing ? 'none' : 'going', {
        id: user?.id,
        name: user?.fullName,
      });
      showBanner(`✓ ${result.message}`);
    } finally {
      setIsRsvpLoading(false);
    }
  };

  const handleReminder = async () => {
    const res = await toggleReminder(event.id);
    showBanner(res.scheduled ? `🔔 ${res.message}` : res.message);
  };

  const handleAddToCalendar = async () => {
    const startDate = parseEventDateTime(event.eventDate, event.timeStr);
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

    if (Platform.OS === 'web') {
      const toIcsDate = (d: Date) =>
        d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Ekklesia Church//Events//EN',
        'BEGIN:VEVENT',
        `UID:${event.id}@ekklesia.church`,
        `DTSTAMP:${toIcsDate(new Date())}`,
        `DTSTART:${toIcsDate(startDate)}`,
        `DTEND:${toIcsDate(endDate)}`,
        `SUMMARY:${event.title}`,
        `LOCATION:${event.location}`,
        `DESCRIPTION:${(event.description || '').replace(/\r?\n/g, ' ')}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT60M',
        'ACTION:DISPLAY',
        `DESCRIPTION:Reminder: ${event.title}`,
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');

      try {
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${event.title.replace(/[^a-z0-9]/gi, '_')}.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showBanner('✓ Calendar invite (.ics) downloaded!');
      } catch {
        showBanner('Could not download calendar file.', true);
      }
      return;
    }

    try {
      const { status } = await NativeCalendar.requestCalendarPermissionsAsync();
      if (status !== 'granted') {
        showBanner('Calendar permission is required to save to your phone calendar.', true);
        return;
      }

      let targetCalendarId: string | null = null;
      if (Platform.OS === 'ios') {
        const defaultCal = await NativeCalendar.getDefaultCalendarAsync();
        targetCalendarId = defaultCal?.id || null;
      }
      if (!targetCalendarId) {
        const calendars = await NativeCalendar.getCalendarsAsync(NativeCalendar.EntityTypes.EVENT);
        const writable =
          calendars.find((c) => c.allowsModifications && c.isPrimary) ||
          calendars.find((c) => c.allowsModifications);
        targetCalendarId = writable?.id || null;
      }

      if (!targetCalendarId) {
        showBanner('No writable calendar found on this device.', true);
        return;
      }

      await NativeCalendar.createEventAsync(targetCalendarId, {
        title: event.title,
        startDate,
        endDate,
        location: event.location,
        notes: event.description || '',
        alarms: [{ relativeOffset: -60 }],
      });

      showBanner("✓ Added to your phone's Calendar with a 1-hour reminder!");
    } catch (err: any) {
      console.warn('Native calendar error:', err);
      showBanner('Could not add event to phone calendar.', true);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]} numberOfLines={1}>
          Event Details
        </Text>
        <TouchableOpacity
          onPress={handleShare}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <Share2 size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {bannerMsg && (
        <View style={[styles.toastBanner, { backgroundColor: bannerMsg.isError ? '#FFEBEE' : '#E8F5E9' }]}>
          <Text style={{ color: bannerMsg.isError ? '#C62828' : '#2E7D32', fontSize: 12, fontWeight: '700', textAlign: 'center' }}>
            {bannerMsg.text}
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.imageCard}>
          <Image source={{ uri: event.imageUrl }} style={styles.image} />
          <View style={[styles.badge, { backgroundColor: colors.burgundy }]}>
            <Text style={styles.badgeText}>{event.category.toUpperCase()}</Text>
          </View>
        </View>

        <Text style={[styles.title, { color: colors.textPrimary }]}>{event.title}</Text>

        {/* Date, Time, Venue Box */}
        <View style={[styles.detailsBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.detailRow}>
            <Calendar size={18} color={colors.burgundy} />
            <View>
              <Text style={[styles.detailTitle, { color: colors.textPrimary }]}>Date</Text>
              <Text style={[styles.detailSub, { color: colors.textSecondary }]}>{event.dateStr}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Clock size={18} color={colors.burgundy} />
            <View>
              <Text style={[styles.detailTitle, { color: colors.textPrimary }]}>Time</Text>
              <Text style={[styles.detailSub, { color: colors.textSecondary }]}>{event.timeStr}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MapPin size={18} color={colors.burgundy} />
            <View>
              <Text style={[styles.detailTitle, { color: colors.textPrimary }]}>Location</Text>
              <Text style={[styles.detailSub, { color: colors.textSecondary }]}>{event.location}</Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={[styles.descBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.descHeader, { color: colors.textPrimary }]}>About This Gathering</Text>
          <Text style={[styles.descText, { color: colors.textSecondary }]}>{event.description}</Text>
        </View>

        {/* RSVP, Reminder & Native Calendar Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[
              styles.rsvpBtn,
              {
                backgroundColor: isGoing ? colors.burgundy : colors.card,
                borderColor: isGoing ? colors.burgundy : colors.borderSubdued,
              },
            ]}
            onPress={handleRsvp}
            disabled={isRsvpLoading}
          >
            {isRsvpLoading ? (
              <ActivityIndicator size="small" color={isGoing ? '#FFFFFF' : colors.burgundy} />
            ) : (
              <>
                {isGoing && <Check size={16} color="#FFFFFF" style={{ marginRight: 6 }} />}
                <Text
                  style={[
                    styles.rsvpBtnText,
                    { color: isGoing ? '#FFFFFF' : colors.textPrimary },
                  ]}
                >
                  {isGoing ? 'RSVP Confirmed ✓' : 'RSVP: I will attend'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.calBtn,
              {
                backgroundColor: isReminderSet ? colors.goldLight : colors.card,
                borderColor: isReminderSet ? colors.goldDark : colors.borderSubdued,
              },
            ]}
            onPress={handleReminder}
          >
            <Bell size={18} color={isReminderSet ? colors.goldDark : colors.textSecondary} />
            <Text style={[styles.calBtnText, { color: isReminderSet ? colors.goldDark : colors.textPrimary }]}>
              {isReminderSet ? 'Reminder Set ✓ (1 hr before)' : 'Set Event Reminder'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.calBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            onPress={handleAddToCalendar}
          >
            <CalendarPlus size={18} color={colors.goldDark} />
            <Text style={[styles.calBtnText, { color: colors.textPrimary }]}>Add to Phone Calendar</Text>
          </TouchableOpacity>
        </View>

        <BrandFooter style={{ marginTop: 12 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  toastBanner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
  },
  imageCard: {
    height: 200,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  detailsBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailSub: {
    fontSize: 13,
    marginTop: 2,
  },
  descBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  descHeader: {
    fontSize: 15,
    fontWeight: '700',
  },
  descText: {
    fontSize: 13,
    lineHeight: 20,
  },
  actionsContainer: {
    gap: 10,
    marginTop: 4,
  },
  rsvpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 22,
    borderWidth: 1,
  },
  rsvpBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  calBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 22,
    borderWidth: 1,
    gap: 8,
  },
  calBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

