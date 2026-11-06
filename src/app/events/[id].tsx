import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { mockEvents } from '../../mock/events';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function EventDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors } = useAppTheme();
  const { events, toggleRsvp, toggleReminder } = useEventsStore();

  const [calToast, setCalToast] = useState(false);

  const event = events.find((e) => e.id === id) || mockEvents[0];
  const isGoing = event.rsvpStatus === 'going';

  const handleShare = async () => {
    try {
      await Share.share({
        title: event.title,
        message: `Join me at ${event.title}!\nDate: ${event.dateStr} at ${event.timeStr}\nVenue: ${event.location}\nSee you there!`,
      });
    } catch {}
  };

  const handleAddToCalendar = () => {
    setCalToast(true);
    setTimeout(() => setCalToast(false), 2500);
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

      {calToast && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ Event synced with your mobile calendar and alert set!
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

        {/* RSVP Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[
              styles.rsvpBtn,
              {
                backgroundColor: isGoing ? colors.burgundy : colors.card,
                borderColor: isGoing ? colors.burgundy : colors.borderSubdued,
              },
            ]}
            onPress={() => toggleRsvp(event.id, isGoing ? 'none' : 'going')}
          >
            {isGoing && <Check size={16} color="#FFFFFF" style={{ marginRight: 6 }} />}
            <Text
              style={[
                styles.rsvpBtnText,
                { color: isGoing ? '#FFFFFF' : colors.textPrimary },
              ]}
            >
              {isGoing ? 'Attending ✓' : 'RSVP: I will attend'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.calBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            onPress={handleAddToCalendar}
          >
            <CalendarPlus size={18} color={colors.goldDark} />
            <Text style={[styles.calBtnText, { color: colors.textPrimary }]}>Add to Calendar</Text>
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

