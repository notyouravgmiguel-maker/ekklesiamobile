import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Headphones,
  Receipt,
  Sparkles,
  Moon,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useNotificationStore } from '../../store/useNotificationStore';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { preferences, togglePreference } = useNotificationStore();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Notification Channels</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>DAILY SPIRITUAL RHYTHM NOTIFICATIONS</Text>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Morning Devotion (6:30 AM)</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Daily morning reminder to start your day with Scripture & meditation
              </Text>
            </View>
            <Switch
              value={preferences.dailyDevotionReminder}
              onValueChange={() => togglePreference('dailyDevotionReminder')}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Evening Bible & Prayer (8:30 PM)</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Evening reminder for quiet reflection, scripture reading, and family prayer
              </Text>
            </View>
            <Switch
              value={preferences.eveningBibleReminder}
              onValueChange={() => togglePreference('eveningBibleReminder')}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <Text style={[styles.cardHeader, { color: colors.textTertiary, marginTop: 12 }]}>CHURCH CELEBRATIONS & GATHERINGS</Text>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Service Reminders</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Sunday celebration and midweek service alerts 1 hour before start
              </Text>
            </View>
            <Switch
              value={preferences.serviceReminders}
              onValueChange={() => togglePreference('serviceReminders')}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>New Sermon Releases</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Instant notifications when weekly audio messages are uploaded
              </Text>
            </View>
            <Switch
              value={preferences.sermonReleases}
              onValueChange={() => togglePreference('sermonReleases')}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Giving Receipts</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Transaction confirmations and tax-ready receipts
              </Text>
            </View>
            <Switch
              value={preferences.givingReceipts}
              onValueChange={() => togglePreference('givingReceipts')}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Serving Duty Reminders</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Ministry department shift alerts 24h in advance
              </Text>
            </View>
            <Switch
              value={preferences.dutyReminders}
              onValueChange={() => togglePreference('dutyReminders')}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Quiet Hours (10 PM - 6 AM)</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Mute all non-critical notifications during sleep
              </Text>
            </View>
            <Switch
              value={preferences.quietHours}
              onValueChange={() => togglePreference('quietHours')}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <BrandFooter style={{ marginTop: 24 }} />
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
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 18,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  rowInfo: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  sub: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
});

