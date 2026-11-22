import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Church,
  Globe,
  Mail,
  Phone,
  ShieldCheck,
  Heart,
} from 'lucide-react-native';
import { useAppTheme } from '../theme/ThemeContext';
import { useChurchSettingsStore } from '../store/liveStores';
import { BrandFooter } from '../components/common/BrandFooter';

export default function AboutScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { settings } = useChurchSettingsStore();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>About Ekklesia</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* App Identity Header */}
        <View style={styles.header}>
          <View style={[styles.iconCircle, { backgroundColor: colors.burgundyLight }]}>
            <Church size={36} color={colors.burgundy} />
          </View>
          <Text style={[styles.appName, { color: colors.textPrimary }]}>{settings.churchName}</Text>
          <Text style={[styles.appVersion, { color: colors.textSecondary }]}>Ekklesia Operating System • Build 2026.11</Text>
          <Text style={[styles.tagline, { color: colors.goldDark }]}>
            "{settings.tagline || 'Listen • Give • Belong'}"
          </Text>
        </View>

        {/* Mission Statement */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>OUR CALLING</Text>
          <Text style={[styles.bodyText, { color: colors.textPrimary }]}>
            {settings.churchFullName || settings.churchName} exists to nurture authentic disciples of Jesus Christ who manifest the Kingdom of God in family, marketplace, and culture through transformative biblical teaching, sacrificial love, and covenant community.
          </Text>
        </View>

        {/* Technology Partner & Developer */}
        <View style={[styles.partnerCard, { backgroundColor: colors.burgundy }]}>
          <Text style={styles.partnerBadge}>OFFICIAL TECHNOLOGY PARTNER</Text>
          <Text style={styles.partnerTitle}>Designed &amp; Engineered by 099 Studios</Text>
          <Text style={styles.partnerDesc}>
            Ekklesia is engineered as a bespoke, state-of-the-art mobile experience providing secure member identity, seamless kingdom giving, and anointed media distribution.
          </Text>

          <BrandFooter inverted style={{ paddingVertical: 10 }} />
        </View>

        {/* Contact & Support */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>CHURCH CENTRAL OFFICE</Text>

          <View style={styles.contactItem}>
            <Globe size={16} color={colors.burgundy} />
            <Text style={[styles.contactText, { color: colors.textPrimary }]}>www.ekklesia.church</Text>
          </View>

          <View style={styles.contactItem}>
            <Mail size={16} color={colors.burgundy} />
            <Text style={[styles.contactText, { color: colors.textPrimary }]}>hello@ekklesia.church</Text>
          </View>

          <View style={styles.contactItem}>
            <Phone size={16} color={colors.burgundy} />
            <Text style={[styles.contactText, { color: colors.textPrimary }]}>+234 1 800 355 5374</Text>
          </View>
        </View>

        {/* Legal & Compliance */}
        <View style={styles.legalBox}>
          <Text style={[styles.legalText, { color: colors.textTertiary }]}>
            © 2026 Ekklesia Church International. All Rights Reserved. Fully compliant with Nigerian Data Protection Act (NDPA 2023).
          </Text>
        </View>

        <BrandFooter style={{ marginTop: 12, marginBottom: 8 }} />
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
    gap: 16,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  appVersion: {
    fontSize: 12,
    marginTop: 2,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  cardHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 21,
  },
  partnerCard: {
    borderRadius: 22,
    padding: 22,
    gap: 8,
    alignItems: 'center',
  },
  partnerBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E5B25D',
    letterSpacing: 1,
  },
  partnerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  partnerDesc: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  contactText: {
    fontSize: 13,
    fontWeight: '500',
  },
  legalBox: {
    paddingHorizontal: 16,
    marginTop: 4,
  },
  legalText: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
});

