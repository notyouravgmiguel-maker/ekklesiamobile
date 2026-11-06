import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Download,
  Calendar,
  CheckCircle2,
  ChevronRight,
  RotateCw,
  XCircle,
  FileSpreadsheet,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useGivingStore } from '../../store/useGivingStore';
import { GivingFund } from '../../types';
import { BrandFooter } from '../../components/common/BrandFooter';

const FUNDS_FILTER: ('All' | GivingFund)[] = ['All', 'Tithe', 'Offering', 'Building Fund'];

export default function GivingHistoryScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { transactions, recurringGifts, cancelRecurringGift } = useGivingStore();

  const [activeFundFilter, setActiveFundFilter] = useState<'All' | GivingFund>('All');
  const [statementDownloaded, setStatementDownloaded] = useState(false);

  const totalNaira = transactions.reduce((acc, curr) => acc + curr.amount, 0);

  const filtered = transactions.filter(
    (t) => activeFundFilter === 'All' || t.fund === activeFundFilter
  );

  const handleDownloadStatement = () => {
    setStatementDownloaded(true);
    setTimeout(() => setStatementDownloaded(false), 2500);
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Giving History</Text>
        <TouchableOpacity
          onPress={handleDownloadStatement}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <FileSpreadsheet size={18} color={colors.burgundy} />
        </TouchableOpacity>
      </View>

      {statementDownloaded && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ Annual Giving Statement (PDF) generated and saved
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Total Summary Card */}
        <View style={[styles.totalCard, { backgroundColor: colors.burgundy }]}>
          <Text style={styles.totalLabel}>TOTAL CONTRIBUTIONS (2026)</Text>
          <Text style={styles.totalAmount}>₦{totalNaira.toLocaleString('en-US')}</Text>
          <Text style={styles.totalSub}>Across Tithes, Offerings &amp; Kingdom Projects</Text>
        </View>

        {/* Recurring Gifts Section */}
        {recurringGifts.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Scheduled Recurring Gifts ({recurringGifts.length})
            </Text>

            <View style={styles.recurringList}>
              {recurringGifts.map((rec) => (
                <View
                  key={rec.id}
                  style={[
                    styles.recurringCard,
                    { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                  ]}
                >
                  <View style={styles.recurringLeft}>
                    <View style={[styles.recurringIconBox, { backgroundColor: colors.goldLight }]}>
                      <RotateCw size={16} color={colors.goldDark} />
                    </View>
                    <View>
                      <Text style={[styles.recFund, { color: colors.textPrimary }]}>{rec.fund}</Text>
                      <Text style={[styles.recMeta, { color: colors.textSecondary }]}>
                        ₦{rec.amount.toLocaleString('en-US')} • {rec.frequency} (Next: {rec.nextDate})
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.cancelRecBtn}
                    onPress={() => cancelRecurringGift(rec.id)}
                  >
                    <Text style={{ fontSize: 11, color: colors.burgundy, fontWeight: '700' }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Transactions List */}
        <View style={styles.section}>
          <View style={styles.filterTabsRow}>
            {FUNDS_FILTER.map((f) => {
              const isSelected = activeFundFilter === f;
              return (
                <TouchableOpacity
                  key={f}
                  onPress={() => setActiveFundFilter(f)}
                  style={[
                    styles.filterTab,
                    {
                      backgroundColor: isSelected ? colors.burgundy : colors.card,
                      borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {f}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.txList}>
            {filtered.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.txCard,
                  { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                ]}
                onPress={() => router.push(`/give/receipt/${item.id}`)}
                activeOpacity={0.8}
              >
                <View style={[styles.txIconWrapper, { backgroundColor: colors.burgundyLight }]}>
                  <CheckCircle2 size={16} color={colors.burgundy} />
                </View>

                <View style={styles.txInfo}>
                  <Text style={[styles.txFund, { color: colors.textPrimary }]}>{item.fund}</Text>
                  <Text style={[styles.txDate, { color: colors.textSecondary }]}>
                    {item.date} • {item.paymentMethod}
                  </Text>
                  <Text style={[styles.txRef, { color: colors.textTertiary }]}>
                    Ref: {item.reference}
                  </Text>
                </View>

                <View style={styles.txRight}>
                  <Text style={[styles.txAmount, { color: colors.textPrimary }]}>
                    ₦{item.amount.toLocaleString('en-US')}
                  </Text>
                  <ChevronRight size={14} color={colors.textTertiary} style={{ marginTop: 4 }} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <BrandFooter style={{ marginTop: 16 }} />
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
  totalCard: {
    borderRadius: 22,
    padding: 22,
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  totalLabel: {
    color: '#E8C59A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  totalAmount: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    marginVertical: 4,
  },
  totalSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  recurringList: {
    gap: 8,
  },
  recurringCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  recurringLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  recurringIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recFund: {
    fontSize: 14,
    fontWeight: '700',
  },
  recMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  cancelRecBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  filterTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  filterTab: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  txList: {
    gap: 10,
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  txIconWrapper: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: {
    flex: 1,
  },
  txFund: {
    fontSize: 14,
    fontWeight: '700',
  },
  txDate: {
    fontSize: 11,
    marginTop: 2,
  },
  txRef: {
    fontSize: 10,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '800',
  },
});

