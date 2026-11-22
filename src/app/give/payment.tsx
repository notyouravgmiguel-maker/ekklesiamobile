import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ShieldAlert,
  CreditCard,
  Building,
  CheckCircle2,
  Lock,
  Sparkles,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useGivingStore } from '../../store/useGivingStore';
import { useAuthStore } from '../../store/useAuthStore';
import { submitGiving } from '../../services/endpoints';
import { BrandFooter } from '../../components/common/BrandFooter';

type Provider = 'Paystack' | 'Flutterwave' | 'Bank Transfer';

export default function PaymentScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user } = useAuthStore();
  const { selectedFund, amount, processDemoPayment, isProcessingPayment } = useGivingStore();

  const [provider, setProvider] = useState<Provider>('Paystack');
  const [cardNumber, setCardNumber] = useState('4084 0842 9912 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('382');
  const [simulateOutcome, setSimulateOutcome] = useState<'success' | 'failure'>('success');
  const [errorMessage, setErrorMessage] = useState('');

  const handlePay = async () => {
    setErrorMessage('');
    if (simulateOutcome === 'failure') {
      // simulate realistic failure recovery flow
      setErrorMessage('Demonstration card declined: Insufficient test funds. Switch to success to complete.');
      return;
    }

    try {
      // Record transaction into live MySQL dashboard (member_giving & offerings)
      await submitGiving({
        amount,
        category: selectedFund,
        paymentMethod: provider,
        donorName: (user as any)?.name || (user as any)?.fullName || 'Faithful Giver',
        memberId: (user as any)?.id ? parseInt(String((user as any).id), 10) : 1,
      });
    } catch (e) {
      console.warn('Dashboard giving sync note:', e);
    }

    const tx = await processDemoPayment({
      fund: selectedFund,
      amount,
      provider,
      paymentMethod:
        provider === 'Bank Transfer'
          ? 'Bank Transfer (Access Bank)'
          : `Debit Card (••• ${cardNumber.slice(-4)})`,
      donorName: (user as any)?.name || (user as any)?.fullName || 'Faithful Giver',
    });

    router.replace(`/give/receipt/${tx.id}` as any);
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Payment Checkout</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* CRITICAL DEMONSTRATION BANNER (Strict prompt requirement #4) */}
        <View style={[styles.demoBanner, { backgroundColor: '#FFF8E1', borderColor: '#FFE082' }]}>
          <ShieldAlert size={20} color="#F57F17" />
          <View style={{ flex: 1 }}>
            <Text style={styles.demoBannerTitle}>DEMONSTRATION PAYMENT ENVIRONMENT</Text>
            <Text style={styles.demoBannerSub}>
              This is a simulated checkout flow for frontend review. No actual funds will be debited from any account.
            </Text>
          </View>
        </View>

        {/* Order Summary Card */}
        <View style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          <Text style={[styles.orderFund, { color: colors.burgundy }]}>{selectedFund}</Text>
          <Text style={[styles.orderAmount, { color: colors.textPrimary }]}>
            ₦{amount.toLocaleString('en-US')}
          </Text>
          <Text style={[styles.orderDonor, { color: colors.textSecondary }]}>
            Contributor: {user.fullName} ({user.memberCode})
          </Text>
        </View>

        {/* Payment Provider Selector */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            SELECT PAYMENT GATEWAY
          </Text>

          <View style={styles.providerRow}>
            {(['Paystack', 'Flutterwave', 'Bank Transfer'] as Provider[]).map((p) => {
              const isSelected = provider === p;
              return (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.providerCard,
                    {
                      backgroundColor: isSelected ? colors.burgundy : colors.card,
                      borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                    },
                  ]}
                  onPress={() => setProvider(p)}
                >
                  {p === 'Bank Transfer' ? (
                    <Building size={20} color={isSelected ? '#FFFFFF' : colors.textPrimary} />
                  ) : (
                    <CreditCard size={20} color={isSelected ? '#FFFFFF' : colors.textPrimary} />
                  )}
                  <Text
                    style={[
                      styles.providerName,
                      { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {p}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Gateway Form Fields */}
        {provider === 'Bank Transfer' ? (
          <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <Text style={[styles.formCardTitle, { color: colors.textPrimary }]}>
              Dedicated Virtual Church Account
            </Text>
            <Text style={[styles.formCardSub, { color: colors.textSecondary }]}>
              Transfer the exact amount to the temporary payment account below.
            </Text>

            <View style={[styles.accountBox, { backgroundColor: colors.cardSecondary }]}>
              <Text style={[styles.accBank, { color: colors.textSecondary }]}>Access Bank</Text>
              <Text style={[styles.accNumber, { color: colors.burgundy }]}>0123456789</Text>
              <Text style={[styles.accName, { color: colors.textPrimary }]}>Ekklesia Church Tithes</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <View style={styles.cardHeaderRow}>
              <Text style={[styles.formCardTitle, { color: colors.textPrimary }]}>
                {provider} Hosted Card Interface
              </Text>
              <View style={styles.secureBadge}>
                <Lock size={12} color="#2E7D32" />
                <Text style={styles.secureBadgeText}>256-bit Encrypted</Text>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Card Number</Text>
              <TextInput
                value={cardNumber}
                onChangeText={setCardNumber}
                keyboardType="number-pad"
                style={[styles.input, { backgroundColor: colors.background, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
              />
            </View>

            <View style={styles.cardRowFields}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Expiry (MM/YY)</Text>
                <TextInput
                  value={expiry}
                  onChangeText={setExpiry}
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                />
              </View>

              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>CVV</Text>
                <TextInput
                  value={cvv}
                  onChangeText={setCvv}
                  keyboardType="number-pad"
                  secureTextEntry
                  style={[styles.input, { backgroundColor: colors.background, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                />
              </View>
            </View>
          </View>
        )}

        {/* Test Simulator Toggle: Success vs Decline */}
        <View style={styles.outcomeSelectorRow}>
          <Text style={[styles.outcomeLabel, { color: colors.textTertiary }]}>Simulate outcome:</Text>
          <TouchableOpacity
            style={[
              styles.outcomeBtn,
              simulateOutcome === 'success' && { backgroundColor: '#E8F5E9', borderColor: '#4CAF50' },
            ]}
            onPress={() => setSimulateOutcome('success')}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#2E7D32' }}>Success</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.outcomeBtn,
              simulateOutcome === 'failure' && { backgroundColor: '#FFEBEE', borderColor: '#EF5350' },
            ]}
            onPress={() => setSimulateOutcome('failure')}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#C62828' }}>Decline (Retry)</Text>
          </TouchableOpacity>
        </View>

        {errorMessage ? (
          <View style={[styles.errorBanner, { backgroundColor: '#FFEBEE', borderColor: '#EF5350' }]}>
            <Text style={{ color: '#C62828', fontSize: 12, fontWeight: '600' }}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Action Button */}
        <TouchableOpacity
          style={[styles.payBtn, { backgroundColor: colors.burgundy }]}
          onPress={handlePay}
          disabled={isProcessingPayment}
          activeOpacity={0.88}
        >
          {isProcessingPayment ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.payBtnText}>
              Authorize Demo Payment of ₦{amount.toLocaleString('en-US')}
            </Text>
          )}
        </TouchableOpacity>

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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  demoBannerTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#E65100',
    letterSpacing: 0.5,
  },
  demoBannerSub: {
    fontSize: 12,
    color: '#8D6E63',
    marginTop: 2,
    lineHeight: 16,
  },
  orderCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  orderFund: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  orderAmount: {
    fontSize: 34,
    fontWeight: '800',
    marginVertical: 4,
  },
  orderDonor: {
    fontSize: 12,
  },
  section: {},
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  providerRow: {
    flexDirection: 'row',
    gap: 10,
  },
  providerCard: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  providerName: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  formCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  formCardTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  formCardSub: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 14,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 4,
  },
  secureBadgeText: {
    color: '#2E7D32',
    fontSize: 10,
    fontWeight: '700',
  },
  fieldGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  cardRowFields: {
    flexDirection: 'row',
    gap: 12,
  },
  accountBox: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    gap: 4,
  },
  accBank: {
    fontSize: 12,
    fontWeight: '600',
  },
  accNumber: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 2,
  },
  accName: {
    fontSize: 13,
    fontWeight: '500',
  },
  outcomeSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  outcomeLabel: {
    fontSize: 12,
  },
  outcomeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CCC',
  },
  errorBanner: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  payBtn: {
    paddingVertical: 15,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

