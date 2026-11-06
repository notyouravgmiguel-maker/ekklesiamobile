import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  User,
  Bell,
  Shield,
  Eye,
  Moon,
  HardDrive,
  CreditCard,
  HelpCircle,
  Info,
  LogOut,
  ChevronRight,
  Sun,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, themeMode, setThemeMode, isDark } = useAppTheme();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Settings</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* User Card */}
        <TouchableOpacity
          style={[styles.profileHeaderCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          onPress={() => router.push('/settings/edit-profile')}
          activeOpacity={0.8}
        >
          <View style={styles.profileTextWrapper}>
            <Text style={[styles.profileName, { color: colors.textPrimary }]}>{user.fullName}</Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{user.email}</Text>
            <Text style={[styles.memberCodeBadge, { color: colors.burgundy }]}>
              {user.memberCode} • Envelope: {user.envelopeNumber}
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textTertiary} />
        </TouchableOpacity>

        {/* 1. Account Section */}
        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>ACCOUNT</Text>
          <View style={[styles.cardGroup, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <TouchableOpacity
              style={[styles.itemRow, { borderBottomColor: colors.borderSubdued }]}
              onPress={() => router.push('/settings/edit-profile')}
            >
              <View style={styles.itemLeft}>
                <User size={18} color={colors.burgundy} />
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>Edit Member Profile</Text>
              </View>
              <ChevronRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.itemRow}
              onPress={() => router.push('/family')}
            >
              <View style={styles.itemLeft}>
                <Shield size={18} color={colors.goldDark} />
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>Family &amp; Guardian Tags</Text>
              </View>
              <ChevronRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Notifications Section */}
        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>PREFERENCES</Text>
          <View style={[styles.cardGroup, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <TouchableOpacity
              style={[styles.itemRow, { borderBottomColor: colors.borderSubdued }]}
              onPress={() => router.push('/settings/notifications')}
            >
              <View style={styles.itemLeft}>
                <Bell size={18} color={colors.burgundy} />
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>Notifications &amp; Reminders</Text>
              </View>
              <ChevronRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.itemRow, { borderBottomColor: colors.borderSubdued }]}
              onPress={() => router.push('/settings/media')}
            >
              <View style={styles.itemLeft}>
                <HardDrive size={18} color={colors.goldDark} />
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>Media &amp; Offline Downloads</Text>
              </View>
              <ChevronRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>

            {/* Dark Mode Switcher */}
            <View style={styles.itemRow}>
              <View style={styles.itemLeft}>
                {isDark ? (
                  <Moon size={18} color={colors.burgundy} />
                ) : (
                  <Sun size={18} color={colors.goldDark} />
                )}
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>
                  {isDark ? 'Dark Theme' : 'Light Theme (Warm Ivory)'}
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={(val) => setThemeMode(val ? 'dark' : 'light')}
                trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* 3. Security & Privacy */}
        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>SECURITY &amp; DATA</Text>
          <View style={[styles.cardGroup, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <TouchableOpacity
              style={[styles.itemRow, { borderBottomColor: colors.borderSubdued }]}
              onPress={() => router.push('/settings/security')}
            >
              <View style={styles.itemLeft}>
                <Shield size={18} color={colors.burgundy} />
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>Biometrics &amp; Security</Text>
              </View>
              <ChevronRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.itemRow}
              onPress={() => router.push('/settings/privacy')}
            >
              <View style={styles.itemLeft}>
                <Eye size={18} color={colors.goldDark} />
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>Privacy &amp; NDPA Controls</Text>
              </View>
              <ChevronRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 4. Support & About */}
        <View style={styles.sectionGroup}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>SUPPORT &amp; ABOUT</Text>
          <View style={[styles.cardGroup, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <TouchableOpacity
              style={[styles.itemRow, { borderBottomColor: colors.borderSubdued }]}
              onPress={() => router.push('/about')}
            >
              <View style={styles.itemLeft}>
                <Info size={18} color={colors.burgundy} />
                <Text style={[styles.itemLabel, { color: colors.textPrimary }]}>About Ekklesia</Text>
              </View>
              <ChevronRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.itemRow}
              onPress={handleLogout}
            >
              <View style={styles.itemLeft}>
                <LogOut size={18} color={colors.error} />
                <Text style={[styles.itemLabel, { color: colors.error, fontWeight: '700' }]}>Sign Out</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Official 099 Studios branding footer */}
        <BrandFooter style={{ marginTop: 24, marginBottom: 8 }} />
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
    gap: 20,
  },
  profileHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
  profileTextWrapper: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
  },
  profileEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  memberCodeBadge: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
  },
  sectionGroup: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardGroup: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});

