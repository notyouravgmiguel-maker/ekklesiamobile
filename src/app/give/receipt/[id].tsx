import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Share2,
  Download,
  ArrowLeft,
  Home,
  Check,
  Receipt as ReceiptIcon,
} from 'lucide-react-native';
import { useAppTheme } from '../../../theme/ThemeContext';
import { useGivingStore } from '../../../store/useGivingStore';
import { BrandFooter } from '../../../components/common/BrandFooter';

export default function ReceiptScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors } = useAppTheme();
  const { transactions } = useGivingStore();

  const [downloaded, setDownloaded] = useState(false);

  const tx = transactions.find((t) => t.id === id) || transactions[0];

  const handleShare = async () => {
    try {
      await Share.share({
        title: `Ekklesia Giving Receipt - ${tx.reference}`,
        message: `Official Ekklesia Giving Receipt\nRef: ${tx.reference}\nFund: ${tx.fund}\nAmount: ₦${tx.amount.toLocaleString('en-US')}\nDate: ${tx.date}\nStatus: ${tx.status}`,
      });
    } catch {}
  };

  const handleDownload = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)/give')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Giving Receipt</Text>
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <Home size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {downloaded && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ Official receipt PDF saved to local downloads
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Receipt Container */}
        <View style={[styles.receiptCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
          {/* Top Notch Status */}
          <View style={[styles.successIconCircle, { backgroundColor: '#E8F5E9' }]}>
            <CheckCircle2 size={36} color="#2E7D32" />
          </View>

          <Text style={[styles.statusText, { color: '#2E7D32' }]}>GIVING SUCCESSFUL</Text>
          <Text style={[styles.amountText, { color: colors.textPrimary }]}>
            ₦{tx.amount.toLocaleString('en-US')}
          </Text>
          <Text style={[styles.fundText, { color: colors.burgundy }]}>{tx.fund}</Text>

          {/* Dotted Divider */}
          <View style={[styles.dottedDivider, { borderColor: colors.borderSubdued }]} />

          {/* Details Table */}
          <View style={styles.detailsTable}>
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Transaction Reference</Text>
              <Text style={[styles.value, { color: colors.textPrimary, fontWeight: '700' }]}>
                {tx.reference}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Official Receipt No.</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>{tx.receiptNumber}</Text>
            </View>

            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Contributor</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>{tx.donorName}</Text>
            </View>

            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Date &amp; Time</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>{tx.date}</Text>
            </View>

            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Payment Channel</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>{tx.paymentMethod}</Text>
            </View>

            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Processed Via</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>{tx.provider} (Demo)</Text>
            </View>
          </View>

          {/* Scripture Blessing */}
          <View style={[styles.scriptureBox, { backgroundColor: colors.cardSecondary }]}>
            <Text style={[styles.scriptureText, { color: colors.textSecondary }]}>
              "And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work." — 2 Corinthians 9:8
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.outlineBtn, { borderColor: colors.borderSubdued, backgroundColor: colors.card }]}
            onPress={handleShare}
          >
            <Share2 size={16} color={colors.textPrimary} />
            <Text style={[styles.btnText, { color: colors.textPrimary }]}>Share Receipt</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.outlineBtn, { borderColor: colors.borderSubdued, backgroundColor: colors.card }]}
            onPress={handleDownload}
          >
            {downloaded ? (
              <Check size={16} color="#2E7D32" />
            ) : (
              <Download size={16} color={colors.textPrimary} />
            )}
            <Text style={[styles.btnText, { color: colors.textPrimary }]}>Download PDF</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.doneBtn, { backgroundColor: colors.burgundy }]}
          onPress={() => router.replace('/(tabs)/give')}
        >
          <Text style={styles.doneBtnText}>Return to Give</Text>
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
  toastBanner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 16,
  },
  receiptCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  successIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  amountText: {
    fontSize: 34,
    fontWeight: '800',
    marginTop: 4,
  },
  fundText: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  dottedDivider: {
    width: '100%',
    borderWidth: 1,
    borderStyle: 'dashed',
    marginVertical: 18,
  },
  detailsTable: {
    width: '100%',
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
  },
  value: {
    fontSize: 13,
  },
  scriptureBox: {
    marginTop: 18,
    padding: 14,
    borderRadius: 14,
    width: '100%',
  },
  scriptureText: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  btnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  doneBtn: {
    paddingVertical: 14,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

