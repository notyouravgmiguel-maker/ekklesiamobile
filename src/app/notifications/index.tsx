import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CheckCheck,
  Trash2,
  Bell,
  Calendar,
  Sparkles,
  Receipt,
  Headphones,
  ChevronRight,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../../theme/ThemeContext';
import { useNotificationStore } from '../../store/useNotificationStore';
import { PushNotificationService } from '../../services/notifications';
import { BrandFooter } from '../../components/common/BrandFooter';

type FilterType = 'all' | 'announcement' | 'sermon' | 'giving' | 'event';

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    unreadCount,
    fetchLiveAnnouncements,
  } = useNotificationStore();

  useEffect(() => {
    fetchLiveAnnouncements();
  }, [fetchLiveAnnouncements]);

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const unread = unreadCount();

  const groups = ['Today', 'Yesterday', 'Earlier'] as const;

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleMarkAllRead = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    markAllAsRead();
  };

  const handleDelete = (id: string) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    deleteNotification(id);
  };

  const handleNotificationPress = (item: any) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    markAsRead(item.id);
    if (item.type === 'sermon') {
      router.push('/(tabs)/sermons');
    } else if (item.type === 'giving') {
      router.push('/give/history');
    } else if (item.type === 'event') {
      router.push('/check-in');
    } else if (item.type === 'duty') {
      router.push('/serving');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'event':
        return <Calendar size={17} color={colors.burgundy} />;
      case 'sermon':
        return <Headphones size={17} color={colors.goldDark} />;
      case 'giving':
        return <Receipt size={17} color="#2E7D32" />;
      case 'duty':
        return <Sparkles size={17} color={colors.goldDark} />;
      default:
        return <Bell size={17} color={colors.burgundy} />;
    }
  };

  const getActionLabel = (type: string) => {
    switch (type) {
      case 'sermon':
        return 'Listen to Sermon';
      case 'giving':
        return 'View Receipt';
      case 'event':
        return 'View Sunday Check-In';
      case 'duty':
        return 'View Serving Roster';
      default:
        return 'View Details';
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'all') return true;
    return n.type === activeFilter;
  });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Top Header - Mobile Optimized to fit unread badge & mark-as-read together */}
      <View style={[styles.topBar, { borderBottomColor: colors.borderSubdued }]}>
        <View style={styles.leftHeaderSection}>
          <TouchableOpacity
            onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
            style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>

          <Text style={[styles.screenTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            Alerts
          </Text>
        </View>

        {/* Right side actions: badge & mark all read fit together seamlessly */}
        <View style={styles.rightHeaderSection}>
          {unread > 0 && (
            <View style={[styles.unreadBadgePill, { backgroundColor: colors.goldLight }]}>
              <Text style={[styles.unreadBadgeText, { color: colors.goldDark }]}>
                {unread} unread
              </Text>
            </View>
          )}

          {unread > 0 && (
            <TouchableOpacity
              onPress={handleMarkAllRead}
              style={[styles.markAllBtn, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              activeOpacity={0.8}
            >
              <CheckCheck size={14} color={colors.burgundy} />
              <Text style={[styles.markAllBtnText, { color: colors.burgundy }]}>Mark as read</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter Chips */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {[
            { id: 'all', label: 'All Alerts' },
            { id: 'announcement', label: 'Announcements' },
            { id: 'sermon', label: 'Sermons' },
            { id: 'giving', label: 'Stewardship' },
            { id: 'event', label: 'Services & Events' },
          ].map((f) => {
            const isSel = activeFilter === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSel ? colors.burgundy : colors.card,
                    borderColor: isSel ? colors.burgundy : colors.borderSubdued,
                  },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setActiveFilter(f.id as FilterType);
                }}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: isSel ? '#FFFFFF' : colors.textPrimary },
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Message Feed */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* Desktop / Outside-App Alert Activation Banner */}
        <TouchableOpacity
          style={[styles.desktopPermCard, { backgroundColor: colors.burgundyLight, borderColor: colors.burgundy }]}
          onPress={async () => {
            triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
            const ok = await PushNotificationService.requestWebPermission();
            if (ok) {
              alert('Desktop alert sent! Look at the bottom-right corner of your screen.');
            } else {
              alert('Permission requested. If you did not see a popup, click the lock icon beside the URL in your browser address bar and enable Notifications.');
            }
          }}
          activeOpacity={0.85}
        >
          <View style={styles.desktopPermLeft}>
            <Bell size={20} color={colors.burgundy} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.desktopPermTitle, { color: colors.burgundy }]}>
                Enable Desktop & System Alerts
              </Text>
              <Text style={[styles.desktopPermSub, { color: colors.textSecondary }]}>
                Tap here to allow live notification banners outside this window.
              </Text>
            </View>
          </View>
          <View style={[styles.testPill, { backgroundColor: colors.burgundy }]}>
            <Text style={styles.testPillText}>Allow / Test</Text>
          </View>
        </TouchableOpacity>
        {groups.map((grp) => {
          const list = filteredNotifications.filter((n) => n.group === grp);
          if (list.length === 0) return null;

          return (
            <View key={grp} style={styles.groupSection}>
              <View style={styles.groupHeaderRow}>
                <Text style={[styles.groupHeader, { color: colors.textTertiary }]}>
                  {grp.toUpperCase()}
                </Text>
                <View style={[styles.groupLine, { backgroundColor: colors.borderSubdued }]} />
              </View>

              <View style={styles.groupList}>
                {list.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.card,
                      {
                        backgroundColor: colors.card,
                        borderColor: item.isRead ? colors.borderSubdued : colors.gold,
                        borderLeftWidth: item.isRead ? 1 : 4,
                        borderLeftColor: item.isRead ? colors.borderSubdued : colors.gold,
                      },
                    ]}
                    onPress={() => handleNotificationPress(item)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardHeader}>
                      <View style={[styles.iconBox, { backgroundColor: colors.surface }]}>
                        {getIcon(item.type)}
                      </View>

                      <View style={{ flex: 1 }}>
                        <View style={styles.typeRow}>
                          <Text style={[styles.notifTypeLabel, { color: colors.goldDark }]}>
                            {item.type.toUpperCase()}
                          </Text>
                          {!item.isRead && <View style={styles.unreadDot} />}
                          <Text style={[styles.timestamp, { color: colors.textTertiary }]}>
                            {item.timestamp}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.notifTitle,
                            {
                              color: colors.textPrimary,
                              fontWeight: item.isRead ? '700' : '800',
                            },
                          ]}
                        >
                          {item.title}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={styles.delBtn}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleDelete(item.id);
                        }}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Trash2 size={15} color={colors.textTertiary} />
                      </TouchableOpacity>
                    </View>

                    <Text style={[styles.message, { color: colors.textSecondary }]}>
                      {item.message}
                    </Text>

                    {/* Action Bar */}
                    <View style={[styles.actionRow, { borderTopColor: colors.borderSubdued }]}>
                      <Text style={[styles.actionText, { color: colors.burgundy }]}>
                        {getActionLabel(item.type)}
                      </Text>
                      <ChevronRight size={14} color={colors.burgundy} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}

        {filteredNotifications.length === 0 && (
          <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Bell size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              All Caught Up
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              You have no unread church messages in this category.
            </Text>
          </View>
        )}

        <BrandFooter style={{ marginTop: 20 }} />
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  leftHeaderSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  rightHeaderSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  unreadBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  markAllBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  filterBar: {
    paddingVertical: 10,
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 40,
    gap: 20,
  },
  groupSection: {
    gap: 10,
  },
  groupHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  groupHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  groupLine: {
    flex: 1,
    height: 1,
  },
  groupList: {
    gap: 12,
  },
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  notifTypeLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#C59B27',
  },
  timestamp: {
    fontSize: 10,
    marginLeft: 'auto',
  },
  notifTitle: {
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  delBtn: {
    padding: 4,
    marginLeft: 4,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
    marginLeft: 50,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    marginLeft: 50,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyBox: {
    borderRadius: 18,
    padding: 36,
    alignItems: 'center',
    borderWidth: 1,
    gap: 10,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  desktopPermCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  desktopPermLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  desktopPermTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  desktopPermSub: {
    fontSize: 11,
    lineHeight: 15,
  },
  testPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
