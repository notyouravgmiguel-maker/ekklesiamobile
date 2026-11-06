import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Sparkles,
  Calendar,
  Clock,
  Check,
  RefreshCw,
  X,
  AlertCircle,
  UserPlus,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { mockServingDuties } from '../../mock/cellGroups';
import { ServingDuty } from '../../types';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function ServingScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [duties, setDuties] = useState<ServingDuty[]>(mockServingDuties);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleConfirm = (id: string) => {
    setDuties((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'Confirmed' } : d))
    );
    showToast('Attendance confirmed! See you at your post.');
  };

  const handleRequestSwap = (id: string) => {
    setDuties((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'Swap Requested' } : d))
    );
    showToast('Swap requested! Sent to ministry department coordinator.');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Serving Schedule</Text>
        <View style={{ width: 38 }} />
      </View>

      {toastMessage && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ {toastMessage}
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.heroCard, { backgroundColor: colors.burgundy }]}>
          <Sparkles size={28} color="#E5B25D" />
          <Text style={styles.heroTitle}>Ministering with Excellence</Text>
          <Text style={styles.heroSub}>
            "Whatever you do, work at it with all your heart, as working for the Lord, not for human masters." — Colossians 3:23
          </Text>
        </View>

        <View style={styles.listSection}>
          <Text style={[styles.sectionHeader, { color: colors.textPrimary }]}>
            My Upcoming Ministry Shifts ({duties.length})
          </Text>

          <View style={styles.dutiesList}>
            {duties.map((duty) => {
              const isConfirmed = duty.status === 'Confirmed';
              const isSwap = duty.status === 'Swap Requested';
              return (
                <View
                  key={duty.id}
                  style={[
                    styles.dutyCard,
                    { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                  ]}
                >
                  <View style={styles.cardHeader}>
                    <View style={[styles.deptBadge, { backgroundColor: colors.burgundyLight }]}>
                      <Text style={[styles.deptBadgeText, { color: colors.burgundy }]}>
                        {duty.department.toUpperCase()}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: isConfirmed ? '#E8F5E9' : isSwap ? '#FFF3E0' : colors.cardSecondary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          {
                            color: isConfirmed ? '#2E7D32' : isSwap ? '#E65100' : colors.textSecondary,
                          },
                        ]}
                      >
                        {duty.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.roleTitle, { color: colors.textPrimary }]}>
                    {duty.role}
                  </Text>

                  <View style={styles.metaRow}>
                    <Calendar size={14} color={colors.textSecondary} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                      {duty.dateStr}
                    </Text>
                  </View>

                  <View style={styles.metaRow}>
                    <Clock size={14} color={colors.textSecondary} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                      {duty.timeStr} • {duty.service}
                    </Text>
                  </View>

                  {/* Actions */}
                  <View style={[styles.cardActions, { borderTopColor: colors.borderSubdued }]}>
                    <TouchableOpacity
                      style={[
                        styles.actionBtn,
                        {
                          backgroundColor: isConfirmed ? '#E8F5E9' : colors.burgundy,
                          borderColor: isConfirmed ? '#4CAF50' : colors.burgundy,
                        },
                      ]}
                      onPress={() => handleConfirm(duty.id)}
                    >
                      <Check size={14} color={isConfirmed ? '#2E7D32' : '#FFFFFF'} />
                      <Text
                        style={[
                          styles.actionBtnText,
                          { color: isConfirmed ? '#2E7D32' : '#FFFFFF' },
                        ]}
                      >
                        {isConfirmed ? 'Confirmed' : 'Confirm Attendance'}
                      </Text>
                    </TouchableOpacity>

                    {!isSwap && (
                      <TouchableOpacity
                        style={[styles.swapBtn, { borderColor: colors.borderSubdued }]}
                        onPress={() => handleRequestSwap(duty.id)}
                      >
                        <RefreshCw size={13} color={colors.textSecondary} />
                        <Text style={[styles.swapBtnText, { color: colors.textSecondary }]}>
                          Request Swap
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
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
  heroCard: {
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    gap: 8,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  listSection: {
    gap: 12,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
  },
  dutiesList: {
    gap: 14,
  },
  dutyCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deptBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  deptBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 12,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    marginTop: 4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  swapBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

