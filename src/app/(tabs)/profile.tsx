import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Users,
  Receipt,
  Bell,
  Settings,
  ChevronRight,
  BookOpen,
  Compass,
  LogIn,
  LogOut,
  X,
  Check,
  UserCheck,
  BookMarked,
} from 'lucide-react-native';
import { useAuthStore, MOCK_ACCOUNTS } from '../../store/useAuthStore';
import { useAppTheme } from '../../theme/ThemeContext';
import { useLiveDevotionStore, useChurchSettingsStore } from '../../store/liveStores';
import { MemberIdCard } from '../../components/cards/MemberIdCard';
import { BrandFooter } from '../../components/common/BrandFooter';
import { Modal } from 'react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, quickLoginAs, logout } = useAuthStore();
  const { devotion, fetchTodayDevotion } = useLiveDevotionStore();
  const { settings, fetchSettings } = useChurchSettingsStore();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const [showSwitchModal, setShowSwitchModal] = React.useState(false);

  React.useEffect(() => {
    fetchTodayDevotion();
    fetchSettings();
  }, []);

  const handleSelectAccount = (key: 'grace' | 'pastor' | 'visitor') => {
    quickLoginAs(key);
    setShowSwitchModal(false);
  };

  const handleSignOut = () => {
    setShowSwitchModal(false);
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' },
        ]}
      >
        {/* Title */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>My ID</Text>

          {/* Direct link to Onboarding */}
          <TouchableOpacity
            style={[styles.tourBadge, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            onPress={() => router.push('/(auth)/onboarding')}
          >
            <Compass size={14} color={colors.burgundy} />
            <Text style={[styles.tourBadgeText, { color: colors.burgundy }]}>View Onboarding</Text>
          </TouchableOpacity>
        </View>

        {/* Burgundy Digital Member Card with QR code */}
        <View style={styles.cardWrapper}>
          <MemberIdCard
            name={user.fullName}
            memberCode={user.memberCode}
            qrValue={`EKKLESIA:${user.memberCode}:${user.id}`}
          />
        </View>

        {/* 3 Stats Row (Matches reference design: 24 Sundays | ₦420,000 given | 3 groups) */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
              {user.stats.sundaysAttended}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Sundays</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
              ₦{(user.stats.totalGivenNaira / 1000).toFixed(0)}k
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Given</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Text style={[styles.statNumber, { color: colors.textPrimary }]}>
              {user.stats.activeGroups}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Groups</Text>
          </View>
        </View>

        {/* Daily Devotion Card */}
        <TouchableOpacity
          style={[styles.devotionBanner, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          onPress={() => router.push('/devotion' as any)}
          activeOpacity={0.88}
        >
          <View style={styles.devotionBannerLeft}>
            <View style={[styles.devotionIconBox, { backgroundColor: 'rgba(197,155,39,0.15)' }]}>
              <BookMarked size={20} color={colors.goldDark} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <Text style={[styles.devotionTag, { color: colors.goldDark }]}>DAILY DEVOTION</Text>
                <View style={[styles.devotionAiPill, { backgroundColor: colors.burgundyLight }]}>
                  <Text style={[styles.devotionAiText, { color: colors.burgundy }]}>Today's Word</Text>
                </View>
              </View>
              <Text style={[styles.devotionCardTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {devotion?.title || 'Walking in Supernatural Favor'}
              </Text>
              <Text style={[styles.devotionCardSub, { color: colors.textSecondary }]}>
                {devotion?.scriptureRef || 'Psalm 5:12'} • Tap to read today's word & prayer
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.textTertiary} />
        </TouchableOpacity>

        {/* Menu Navigation List */}
        <View style={[styles.menuContainer, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <TouchableOpacity
            style={[styles.menuItem, { borderBottomColor: colors.borderSubdued }]}
            onPress={() => router.push('/devotion' as any)}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(197,155,39,0.15)' }]}>
                <BookMarked size={18} color={colors.goldDark} />
              </View>
              <Text style={[styles.menuText, { color: colors.textPrimary }]}>Daily Devotion & Prayer</Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomColor: colors.borderSubdued }]}
            onPress={() => router.push('/family')}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.burgundyLight }]}>
                <Users size={18} color={colors.burgundy} />
              </View>
              <Text style={[styles.menuText, { color: colors.textPrimary }]}>Family</Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomColor: colors.borderSubdued }]}
            onPress={() => router.push('/give/history')}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.goldLight }]}>
                <Receipt size={18} color={colors.goldDark} />
              </View>
              <Text style={[styles.menuText, { color: colors.textPrimary }]}>Giving history</Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomColor: colors.borderSubdued }]}
            onPress={() => router.push('/bible')}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.cardSecondary }]}>
                <BookOpen size={18} color={colors.burgundy} />
              </View>
              <Text style={[styles.menuText, { color: colors.textPrimary }]}>Holy Bible </Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, { borderBottomColor: colors.borderSubdued }]}
            onPress={() => router.push('/notifications')}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.burgundyLight }]}>
                <Bell size={18} color={colors.burgundy} />
              </View>
              <Text style={[styles.menuText, { color: colors.textPrimary }]}>Notifications</Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/settings')}
            activeOpacity={0.7}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconCircle, { backgroundColor: colors.cardSecondary }]}>
                <Settings size={18} color={colors.textPrimary} />
              </View>
              <Text style={[styles.menuText, { color: colors.textPrimary }]}>Settings</Text>
            </View>
            <ChevronRight size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

        {/* Switch Account / Sign In */}
        <TouchableOpacity
          style={[styles.switchAccountBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          onPress={() => setShowSwitchModal(true)}
          activeOpacity={0.8}
        >
          <LogIn size={18} color={colors.burgundy} />
          <Text style={[styles.switchAccountText, { color: colors.burgundy }]}>
            Sign In / Switch Member Account
          </Text>
        </TouchableOpacity>

        {/* Powered by 099 Studios branding footer */}
        <BrandFooter style={{ marginTop: 24, marginBottom: 8 }} />

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Account Switcher Modal */}
      <Modal visible={showSwitchModal} animationType="slide" transparent onRequestClose={() => setShowSwitchModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, maxWidth: isTablet ? 560 : '100%', alignSelf: 'center', width: '100%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Switch Account</Text>
              <TouchableOpacity onPress={() => setShowSwitchModal(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
              Currently active: <Text style={{ fontWeight: '700', color: colors.burgundy }}>{user.fullName}</Text> ({user.memberCode})
            </Text>

            {/* Profile Options */}
            <View style={styles.accountsList}>
              {[
                { key: 'grace' as const, name: 'Grace Adeyemi', role: 'Active Member • Lekki', code: 'EKK-20418' },
                { key: 'pastor' as const, name: 'Pastor Tunde Adeyemi', role: 'Senior Pastor • Main Campus', code: 'EKK-10001' },
                { key: 'visitor' as const, name: 'Chinedu Eze (Guest)', role: 'First-Time Guest Pass', code: 'VIS-90142' },
              ].map((item) => {
                const isActive = user.memberCode === item.code;
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.accountCard,
                      { backgroundColor: colors.surface, borderColor: isActive ? colors.burgundy : colors.borderSubdued },
                      isActive && { borderWidth: 2 },
                    ]}
                    onPress={() => handleSelectAccount(item.key)}
                  >
                    <View style={styles.accountCardLeft}>
                      <View style={[styles.accountAvatarCircle, { backgroundColor: colors.burgundyLight }]}>
                        <UserCheck size={18} color={colors.burgundy} />
                      </View>
                      <View>
                        <Text style={[styles.accountCardName, { color: colors.textPrimary }]}>{item.name}</Text>
                        <Text style={[styles.accountCardRole, { color: colors.textSecondary }]}>{item.role}</Text>
                      </View>
                    </View>
                    {isActive ? (
                      <Check size={18} color={colors.burgundy} />
                    ) : (
                      <Text style={[styles.switchBadge, { color: colors.accent }]}>Switch</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.loginNewBtn, { borderColor: colors.borderSubdued }]}
              onPress={() => {
                setShowSwitchModal(false);
                router.push('/(auth)/login');
              }}
            >
              <LogIn size={16} color={colors.textPrimary} />
              <Text style={[styles.loginNewText, { color: colors.textPrimary }]}>
                Sign In with Different Phone / Email
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.signOutBtn, { backgroundColor: colors.burgundyLight }]}
              onPress={handleSignOut}
            >
              <LogOut size={16} color={colors.burgundy} />
              <Text style={[styles.signOutText, { color: colors.burgundy }]}>Sign Out of Ekklesia</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  tourBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  tourBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardWrapper: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 3,
    fontWeight: '500',
  },
  devotionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  devotionBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  devotionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  devotionTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  devotionAiPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  devotionAiText: {
    fontSize: 9,
    fontWeight: '700',
  },
  devotionCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  devotionCardSub: {
    fontSize: 11,
    marginTop: 2,
  },
  menuContainer: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
  },
  switchAccountText: {
    fontSize: 14,
    fontWeight: '700',
  },
  menuText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalSubtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  accountsList: {
    gap: 10,
    marginBottom: 16,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  accountCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  accountAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountCardName: {
    fontSize: 14,
    fontWeight: '700',
  },
  accountCardRole: {
    fontSize: 11,
    marginTop: 2,
  },
  switchBadge: {
    fontSize: 12,
    fontWeight: '700',
  },
  loginNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  loginNewText: {
    fontSize: 13,
    fontWeight: '600',
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
  },
  signOutText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
