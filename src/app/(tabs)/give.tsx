import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Info, History, ChevronRight } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useGivingStore } from '../../store/useGivingStore';
import { useChurchSettingsStore } from '../../store/liveStores';
import { GivingFund } from '../../types';
import { GIVING_FUNDS } from '../../mock/giving';

const QUICK_AMOUNTS = [5000, 10000, 25000, 50000];

export default function GiveScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { selectedFund, setSelectedFund, amount, setAmount } = useGivingStore();
  const { settings: churchSettings } = useChurchSettingsStore();

  const [customAmountText, setCustomAmountText] = useState(amount.toString());

  const handleSelectQuickAmount = (val: number) => {
    setAmount(val);
    setCustomAmountText(val.toString());
  };

  const handleAmountInputChange = (text: string) => {
    // Only allow numbers
    const clean = text.replace(/[^0-9]/g, '');
    setCustomAmountText(clean);
    const parsed = parseInt(clean, 10);
    if (!isNaN(parsed)) {
      setAmount(parsed);
    } else {
      setAmount(0);
    }
  };

  const handleContinue = () => {
    if (amount <= 0) return;
    router.push('/give/payment');
  };

  const churchName = churchSettings?.churchName || 'Christ Chapel';
  const currencySymbol = churchSettings?.currency || '₦';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Give</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Support the work and mission of {churchName}.
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.historyIconBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            onPress={() => router.push('/give/history')}
            activeOpacity={0.8}
          >
            <History size={18} color={colors.burgundy} />
          </TouchableOpacity>
        </View>

        {/* Fund Selector Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.fundPillsContainer}
        >
          {GIVING_FUNDS.map((fund) => {
            const isSelected = selectedFund === fund.id;
            return (
              <TouchableOpacity
                key={fund.id}
                onPress={() => setSelectedFund(fund.id)}
                style={[
                  styles.fundPill,
                  {
                    backgroundColor: isSelected ? colors.burgundy : colors.card,
                    borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                  },
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.fundPillText,
                    { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                  ]}
                >
                  {fund.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Big Amount Display Box */}
        <View style={styles.amountDisplayContainer}>
          <Text style={[styles.currencyPrefix, { color: colors.textPrimary }]}>₦</Text>
          <TextInput
            value={amount ? Number(amount).toLocaleString('en-US') : '0'}
            onChangeText={handleAmountInputChange}
            keyboardType="number-pad"
            style={[styles.amountInput, { color: colors.textPrimary }]}
            maxLength={12}
          />
        </View>

        {/* Quick Amount Chips (Matches reference screen: ₦50,000 active gold) */}
        <View style={styles.quickChipsRow}>
          {QUICK_AMOUNTS.map((val) => {
            const isChipSelected = amount === val;
            return (
              <TouchableOpacity
                key={val}
                onPress={() => handleSelectQuickAmount(val)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isChipSelected ? colors.gold : colors.card,
                    borderColor: isChipSelected ? colors.gold : colors.borderSubdued,
                  },
                ]}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: isChipSelected ? '#FFFFFF' : colors.textPrimary,
                      fontWeight: isChipSelected ? '700' : '500',
                    },
                  ]}
                >
                  ₦{val.toLocaleString('en-US')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Summary Card */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.borderSubdued,
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.summaryRow, { borderBottomColor: colors.borderSubdued }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Fund</Text>
            <View style={styles.summaryValueRow}>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{selectedFund}</Text>
              <ChevronRight size={16} color={colors.textTertiary} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.summaryRow, { borderBottomColor: colors.borderSubdued }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total</Text>
            <View style={styles.summaryValueRow}>
              <Text style={[styles.summaryValue, { color: colors.textPrimary, fontWeight: '700' }]}>
                ₦{amount.toLocaleString('en-US')}
              </Text>
              <ChevronRight size={16} color={colors.textTertiary} />
            </View>
          </TouchableOpacity>

          <View style={styles.demoNoticeRow}>
            <Info size={15} color={colors.textTertiary} />
            <Text style={[styles.demoNoticeText, { color: colors.textTertiary }]}>
              Demo payment only
            </Text>
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            {
              backgroundColor: colors.burgundy,
              opacity: amount > 0 ? 1 : 0.6,
            },
          ]}
          onPress={handleContinue}
          disabled={amount <= 0}
          activeOpacity={0.88}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>

        {/* Recurring Giving Option */}
        <TouchableOpacity
          style={styles.recurringOptionRow}
          onPress={() => router.push('/give/history')}
        >
          <Text style={[styles.recurringOptionText, { color: colors.goldDark }]}>
            View giving history &amp; manage recurring gifts &gt;
          </Text>
        </TouchableOpacity>

        <View style={{ height: 110 }} />
      </ScrollView>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  historyIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  fundPillsContainer: {
    gap: 8,
    paddingBottom: 24,
  },
  fundPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  fundPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  amountDisplayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  currencyPrefix: {
    fontSize: 38,
    fontWeight: '800',
    marginRight: 2,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '800',
    textAlign: 'center',
    minWidth: 160,
    padding: 0,
  },
  quickChipsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 28,
  },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 12,
  },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  summaryValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    fontSize: 14,
  },
  demoNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  demoNoticeText: {
    fontSize: 12,
  },
  continueButton: {
    borderRadius: 24,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  recurringOptionRow: {
    marginTop: 18,
    alignItems: 'center',
  },
  recurringOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

