import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  Bell,
  QrCode,
  Gift,
  HandHeart,
  BookOpen,
  BookMarked,
  FileEdit,
  Users,
  Sparkles,
} from 'lucide-react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { useCheckInStore } from '../../store/useCheckInStore';
import { useAppTheme } from '../../theme/ThemeContext';
import { useLiveSermonsStore, useLiveEventsStore, useChurchSettingsStore } from '../../store/liveStores';
import { mockEvents } from '../../mock/events';
import { SermonCard } from '../../components/cards/SermonCard';
import { EventCard } from '../../components/cards/EventCard';
import { BrandFooter } from '../../components/common/BrandFooter';
import { AiAssistantModal } from '../../components/ai/AiAssistantModal';
import { AudioQuickResumeWidget } from '../../components/widgets/AudioQuickResumeWidget';

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const { isCheckedInToday, activeService } = useCheckInStore();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const [aiModalVisible, setAiModalVisible] = useState(false);

  const { sermons, fetchSermons } = useLiveSermonsStore();
  const { events, fetchEvents } = useLiveEventsStore();
  const { settings, fetchSettings } = useChurchSettingsStore();

  useEffect(() => {
    fetchSermons();
    fetchEvents(true);
    fetchSettings();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchEvents(true);
    }, [fetchEvents])
  );

  const latestSermon = sermons.length > 0 ? sermons[0] : null;
  const upcomingEvents = events.length > 0 ? events.slice(0, 2) : mockEvents.slice(0, 2);
  const nowDate = new Date();
  const todayIso = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
  const nextEvent =
    events.find((e) => !e.eventDate || e.eventDate >= todayIso) ||
    (events.length > 0 ? events[0] : null);
  const isNextEventToday = !nextEvent?.eventDate || nextEvent.eventDate === todayIso;
  const unread = unreadCount();

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  // Real-time dynamic greeting calculation
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Real-time formatted date string
  const getFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    });
  };

  const handleActionPress = (path: string) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    router.push(path as any);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { maxWidth: isTablet ? 760 : '100%', alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* Top Header - Mobile Engineered to fit perfectly */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.profileRow}
            onPress={() => {
              triggerHaptic();
              router.push('/(tabs)/profile');
            }}
            activeOpacity={0.8}
          >
            <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
            <View style={styles.greetingContainer}>
              <Text
                style={[styles.greeting, { color: colors.textPrimary }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {getGreeting()}, {user.fullName.split(' ')[0]}
              </Text>
              <Text
                style={[styles.dateSubtitle, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {getFormattedDate()}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerRightActions}>
            <TouchableOpacity
              style={[
                styles.bellButton,
                {
                  backgroundColor: isDark
                    ? 'rgba(197,155,39,0.15)'
                    : 'rgba(197,155,39,0.12)',
                  borderColor: colors.accent,
                },
              ]}
              onPress={() => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
                setAiModalVisible(true);
              }}
              activeOpacity={0.8}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Sparkles size={18} color={colors.accent} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.bellButton,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={() => {
                triggerHaptic();
                router.push('/notifications');
              }}
              activeOpacity={0.8}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Bell size={20} color={colors.textPrimary} />
              {unread > 0 && (
                <View style={[styles.notifBadge, { backgroundColor: colors.burgundy }]} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Card: Next Upcoming Event / Service */}
        <View style={styles.heroCard}>
          <View style={styles.heroContent}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                if (nextEvent?.id) {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  router.push(`/events/${nextEvent.id}`);
                }
              }}
            >
              <Text style={styles.heroTitle} numberOfLines={2}>
                {nextEvent ? nextEvent.title : activeService.title}
              </Text>
              <Text style={styles.heroSubtitle} numberOfLines={2}>
                {nextEvent
                  ? `${nextEvent.dateStr} • ${nextEvent.timeStr} • ${nextEvent.location}`
                  : activeService.time}
              </Text>
            </TouchableOpacity>

            {isNextEventToday ? (
              <TouchableOpacity
                style={[
                  styles.checkInButton,
                  isCheckedInToday && { backgroundColor: '#4CAF50' },
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
                  router.push('/check-in');
                }}
                activeOpacity={0.85}
              >
                <QrCode size={16} color="#3E2723" strokeWidth={2.4} />
                <Text style={styles.checkInButtonText}>
                  {isCheckedInToday ? 'Checked in ✓' : 'Check in'}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[
                  styles.checkInButton,
                  nextEvent?.rsvpStatus === 'going' && { backgroundColor: '#4CAF50' },
                ]}
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
                  if (nextEvent?.id) {
                    router.push(`/events/${nextEvent.id}`);
                  } else {
                    router.push('/(tabs)/events');
                  }
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.checkInButtonText}>
                  {nextEvent?.rsvpStatus === 'going' ? 'Registered ✓' : 'Register'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Image
            source={{
              uri:
                nextEvent?.imageUrl ||
                'https://images.unsplash.com/photo-1519791883288-dc8bd696e667?w=600&auto=format&fit=crop&q=80',
            }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        {/* Quick Actions Row */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => handleActionPress('/(tabs)/give')}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.actionIconCircle,
                { backgroundColor: colors.card, borderColor: colors.borderSubdued },
              ]}
            >
              <Gift size={20} color={colors.burgundy} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Give</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => handleActionPress('/prayer')}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.actionIconCircle,
                { backgroundColor: colors.card, borderColor: colors.borderSubdued },
              ]}
            >
              <HandHeart size={20} color={colors.burgundy} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Pray</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => handleActionPress('/bible')}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.actionIconCircle,
                { backgroundColor: colors.card, borderColor: colors.borderSubdued },
              ]}
            >
              <BookOpen size={20} color={colors.burgundy} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Bible</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => handleActionPress('/journal')}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.actionIconCircle,
                { backgroundColor: colors.card, borderColor: colors.borderSubdued },
              ]}
            >
              <FileEdit size={20} color={colors.burgundy} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Journal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => handleActionPress('/devotion')}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.actionIconCircle,
                { backgroundColor: 'rgba(197,155,39,0.12)', borderColor: colors.goldDark },
              ]}
            >
              <BookMarked size={20} color={colors.goldDark} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>Devotion</Text>
          </TouchableOpacity>
        </View>

        {/* Audio Quick-Resume Widget */}
        <AudioQuickResumeWidget />

        {/* Latest Sermon Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Latest Sermon</Text>
            <TouchableOpacity
              onPress={() => {
                triggerHaptic();
                router.push('/(tabs)/sermons');
              }}
            >
              <Text style={[styles.seeAllText, { color: colors.goldDark }]}>See All &gt;</Text>
            </TouchableOpacity>
          </View>
          {latestSermon ? (
            <SermonCard sermon={latestSermon} />
          ) : (
            <View style={[styles.emptySermonCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
              <Text style={[styles.emptySermonText, { color: colors.textSecondary }]}>
                No sermons published yet. Check back soon!
              </Text>
            </View>
          )}
        </View>

        {/* Upcoming Events Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Upcoming Events</Text>
            <TouchableOpacity
              onPress={() => {
                triggerHaptic();
                router.push('/(tabs)/events');
              }}
            >
              <Text style={[styles.seeAllText, { color: colors.goldDark }]}>See All &gt;</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.eventsList}>
            {upcomingEvents.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </View>
        </View>

        {/* Church Life Shortcuts */}
        <View style={styles.lifeRow}>
          <TouchableOpacity
            style={[
              styles.lifeCard,
              { backgroundColor: colors.card, borderColor: colors.borderSubdued },
            ]}
            onPress={() => {
              triggerHaptic();
              router.push('/cell-groups');
            }}
            activeOpacity={0.85}
          >
            <View style={[styles.lifeBadge, { backgroundColor: colors.burgundyLight }]}>
              <Users size={16} color={colors.burgundy} />
            </View>
            <Text style={[styles.lifeCardTitle, { color: colors.textPrimary }]}>Cell Groups</Text>
            <Text style={[styles.lifeCardSub, { color: colors.textSecondary }]}>Connect near home</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.lifeCard,
              { backgroundColor: colors.card, borderColor: colors.borderSubdued },
            ]}
            onPress={() => {
              triggerHaptic();
              router.push('/couples');
            }}
            activeOpacity={0.85}
          >
            <View style={[styles.lifeBadge, { backgroundColor: colors.goldLight }]}>
              <HandHeart size={16} color={colors.goldDark} />
            </View>
            <Text style={[styles.lifeCardTitle, { color: colors.textPrimary }]}>Couples Fellowship</Text>
            <Text style={[styles.lifeCardSub, { color: colors.textSecondary }]}>Dinner & Marriage</Text>
          </TouchableOpacity>
        </View>

        <BrandFooter style={{ marginTop: 24, marginBottom: 8 }} />
        <View style={{ height: 100 }} />
      </ScrollView>
      <AiAssistantModal visible={aiModalVisible} onClose={() => setAiModalVisible(false)} />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E6D7D9',
  },
  greetingContainer: {
    justifyContent: 'center',
    flex: 1,
  },
  greeting: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  dateSubtitle: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '400',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  notifBadge: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    position: 'absolute',
    top: 9,
    right: 9,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  heroCard: {
    backgroundColor: '#6A1324',
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    height: 156,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 22,
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 24,
  },
  heroContent: {
    flex: 1,
    zIndex: 2,
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  heroSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
    marginBottom: 14,
  },
  checkInButton: {
    backgroundColor: '#E5B25D',
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 18,
    gap: 6,
  },
  checkInButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3E2723',
    letterSpacing: 0.2,
  },
  heroImage: {
    width: 140,
    height: '100%',
    opacity: 0.75,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 26,
    gap: 16,
  },
  actionItem: {
    alignItems: 'center',
    flex: 1,
  },
  actionIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  eventsList: {
    gap: 10,
  },
  lifeRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  lifeCard: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  lifeBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  lifeCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  lifeCardSub: {
    fontSize: 11,
  },
  emptySermonCard: {
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySermonText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
