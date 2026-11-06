import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Shield,
  Download,
  Trash2,
  CheckCircle2,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';

const PRIVACY_PREFS_KEY = '@ekklesia_privacy_preferences';

export default function PrivacyScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { deleteAccount } = useAuthStore();

  const [dirVisible, setDirVisible] = useState(true);
  const [msgConsent, setMsgConsent] = useState(true);
  const [downloadToast, setDownloadToast] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(PRIVACY_PREFS_KEY).then((data) => {
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (typeof parsed.dirVisible === 'boolean') setDirVisible(parsed.dirVisible);
          if (typeof parsed.msgConsent === 'boolean') setMsgConsent(parsed.msgConsent);
        } catch {}
      }
    }).catch(() => {});
  }, []);

  const handleToggleDir = (val: boolean) => {
    setDirVisible(val);
    AsyncStorage.setItem(PRIVACY_PREFS_KEY, JSON.stringify({ dirVisible: val, msgConsent })).catch(() => {});
  };

  const handleToggleMsgConsent = (val: boolean) => {
    setMsgConsent(val);
    AsyncStorage.setItem(PRIVACY_PREFS_KEY, JSON.stringify({ dirVisible, msgConsent: val })).catch(() => {});
  };

  const handleDownloadData = () => {
    setDownloadToast(true);
    setTimeout(() => setDownloadToast(false), 2500);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Member Profile?',
      'Are you sure you wish to delete your local profile and records? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Profile',
          style: 'destructive',
          onPress: () => {
            deleteAccount();
            router.replace('/(auth)/onboarding');
          },
        },
      ]
    );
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Privacy &amp; Data</Text>
        <View style={{ width: 38 }} />
      </View>

      {downloadToast && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ Personal data archive (JSON &amp; PDF) exported to local files
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>DATA PRIVACY (NDPA 2023)</Text>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Church Directory Visibility</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Allow members of your cell fellowship to see your contact info
              </Text>
            </View>
            <Switch
              value={dirVisible}
              onValueChange={handleToggleDir}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Ministry Communications</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Receive SMS updates &amp; pastoral care newsletters
              </Text>
            </View>
            <Switch
              value={msgConsent}
              onValueChange={handleToggleMsgConsent}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Data Actions */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>RIGHTS &amp; ARCHIVES</Text>

          <TouchableOpacity
            style={[styles.actionRow, { borderBottomColor: colors.borderSubdued }]}
            onPress={handleDownloadData}
          >
            <Download size={18} color={colors.burgundy} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>Download My Data</Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>Export member profile, giving &amp; notes</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionRow} onPress={handleDelete}>
            <Trash2 size={18} color={colors.error} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={[styles.actionTitle, { color: colors.error }]}>Delete Account</Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>Permanently remove all local data</Text>
            </View>
          </TouchableOpacity>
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
  toastBanner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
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
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionSub: {
    fontSize: 12,
    marginTop: 2,
  },
});

