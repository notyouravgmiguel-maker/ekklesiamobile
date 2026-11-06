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
  Fingerprint,
  KeyRound,
  Smartphone,
  LogOut,
  ShieldCheck,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function SecurityScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, toggleBiometrics, togglePin } = useAuthStore();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Security</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>AUTHENTICATION</Text>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowLeft}>
              <Fingerprint size={20} color={colors.burgundy} />
              <View>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Biometric Authentication</Text>
                <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Face ID / Fingerprint unlock</Text>
              </View>
            </View>
            <Switch
              value={user.biometricsEnabled}
              onValueChange={toggleBiometrics}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <KeyRound size={20} color={colors.goldDark} />
              <View>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Security PIN</Text>
                <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Require 4-digit PIN on app launch</Text>
              </View>
            </View>
            <Switch
              value={user.pinEnabled}
              onValueChange={togglePin}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Active Devices */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>ACTIVE LOGINS</Text>

          <View style={styles.deviceRow}>
            <Smartphone size={20} color={colors.burgundy} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.deviceName, { color: colors.textPrimary }]}>iPhone 15 Pro (This Device)</Text>
              <Text style={[styles.deviceSub, { color: colors.textSecondary }]}>Lagos, Nigeria • Active now</Text>
            </View>
            <View style={[styles.activePill, { backgroundColor: '#E8F5E9' }]}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#2E7D32' }}>Active</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.signOutAllBtn, { borderColor: colors.borderSubdued, backgroundColor: colors.card }]}
          onPress={() => Alert.alert('Sessions Cleared', 'All other mobile sessions have been safely terminated.')}
        >
          <LogOut size={16} color={colors.error} />
          <Text style={[styles.signOutAllText, { color: colors.error }]}>Sign Out All Other Devices</Text>
        </TouchableOpacity>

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
  sectionCard: {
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
    borderBottomWidth: 1,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '600',
  },
  deviceSub: {
    fontSize: 12,
    marginTop: 2,
  },
  activePill: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  signOutAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
  },
  signOutAllText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

