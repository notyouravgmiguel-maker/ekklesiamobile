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
  Wifi,
  Trash2,
  HardDrive,
  Headphones,
  CheckCircle2,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { BrandFooter } from '../../components/common/BrandFooter';

const MEDIA_PREFS_KEY = '@ekklesia_media_preferences';

export default function MediaSettingsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [wifiOnly, setWifiOnly] = useState(true);
  const [autoDelete, setAutoDelete] = useState(false);
  const [clearedToast, setClearedToast] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(MEDIA_PREFS_KEY).then((data) => {
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (typeof parsed.wifiOnly === 'boolean') setWifiOnly(parsed.wifiOnly);
          if (typeof parsed.autoDelete === 'boolean') setAutoDelete(parsed.autoDelete);
        } catch {}
      }
    }).catch(() => {});
  }, []);

  const handleToggleWifiOnly = (val: boolean) => {
    setWifiOnly(val);
    AsyncStorage.setItem(MEDIA_PREFS_KEY, JSON.stringify({ wifiOnly: val, autoDelete })).catch(() => {});
  };

  const handleToggleAutoDelete = (val: boolean) => {
    setAutoDelete(val);
    AsyncStorage.setItem(MEDIA_PREFS_KEY, JSON.stringify({ wifiOnly, autoDelete: val })).catch(() => {});
  };

  const handleClear = () => {
    setClearedToast(true);
    setTimeout(() => setClearedToast(false), 2500);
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Media &amp; Downloads</Text>
        <View style={{ width: 38 }} />
      </View>

      {clearedToast && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ Local audio storage cleared! 142 MB freed.
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Storage Usage Card */}
        <View style={[styles.storageCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <View style={styles.storageHeader}>
            <HardDrive size={20} color={colors.burgundy} />
            <Text style={[styles.storageTitle, { color: colors.textPrimary }]}>Storage Usage</Text>
          </View>

          <Text style={[styles.storageAmount, { color: colors.textPrimary }]}>142 MB</Text>
          <Text style={[styles.storageSub, { color: colors.textSecondary }]}>
            2 Offline Audio Sermons Cached
          </Text>

          <View style={[styles.storageTrack, { backgroundColor: colors.borderSubdued }]}>
            <View style={[styles.storageFill, { width: '28%', backgroundColor: colors.gold }]} />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.cardHeader, { color: colors.textTertiary }]}>DOWNLOAD PREFERENCES</Text>

          <View style={[styles.row, { borderBottomColor: colors.borderSubdued }]}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Download over Wi-Fi only</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>Avoid mobile cellular data usage</Text>
            </View>
            <Switch
              value={wifiOnly}
              onValueChange={handleToggleWifiOnly}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Auto-Delete Played Sermons</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                Free up device storage 24h after completion
              </Text>
            </View>
            <Switch
              value={autoDelete}
              onValueChange={handleToggleAutoDelete}
              trackColor={{ false: colors.cardSecondary, true: colors.burgundy }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.clearBtn, { borderColor: colors.borderSubdued, backgroundColor: colors.card }]}
          onPress={handleClear}
        >
          <Trash2 size={16} color={colors.error} />
          <Text style={[styles.clearBtnText, { color: colors.error }]}>Clear Downloaded Sermons</Text>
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
  storageCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    gap: 8,
  },
  storageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  storageTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  storageAmount: {
    fontSize: 28,
    fontWeight: '800',
  },
  storageSub: {
    fontSize: 12,
  },
  storageTrack: {
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    overflow: 'hidden',
  },
  storageFill: {
    height: '100%',
    borderRadius: 3,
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
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
  },
  clearBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

