import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Plus,
  HandHeart,
  CheckCircle2,
  Lock,
  EyeOff,
  Sparkles,
  Heart,
  X,
  Check,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { usePrayerStore } from '../../store/usePrayerStore';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function PrayerScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { prayers, submitPrayer, incrementPrayedCount, fetchPrayers } = usePrayerStore();

  useEffect(() => {
    fetchPrayers();
  }, [fetchPrayers]);

  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isConfidential, setIsConfidential] = useState(true);
  const [submittedToast, setSubmittedToast] = useState(false);

  const handleSubmit = () => {
    if (!title.trim()) return;
    submitPrayer({
      title: title.trim(),
      details: details.trim(),
      isAnonymous,
      isConfidential,
    });
    setTitle('');
    setDetails('');
    setSubmittedToast(true);
    setTimeout(() => {
      setSubmittedToast(false);
      setModalVisible(false);
    }, 1000);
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Prayer Support</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={[styles.backBtn, { backgroundColor: colors.burgundy }]}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Pastoral Assurance Card */}
        <View style={[styles.assuranceCard, { backgroundColor: colors.burgundy }]}>
          <HandHeart size={28} color="#E5B25D" />
          <Text style={styles.assuranceTitle}>"You are not carrying this alone."</Text>
          <Text style={styles.assuranceSub}>
            Every request submitted here is covered daily by our pastoral intercessory altar in total confidentiality.
          </Text>

          <TouchableOpacity
            style={styles.newRequestBtn}
            onPress={() => setModalVisible(true)}
          >
            <Plus size={16} color="#3E2723" />
            <Text style={styles.newRequestBtnText}>Submit Prayer Request</Text>
          </TouchableOpacity>
        </View>

        {/* Requests List */}
        <View style={styles.listSection}>
          <Text style={[styles.sectionHeader, { color: colors.textPrimary }]}>
            My Active Petitions ({prayers.length})
          </Text>

          <View style={styles.prayersList}>
            {prayers.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.prayerCard,
                  { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                ]}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.prayerDate, { color: colors.textTertiary }]}>
                    Submitted {item.dateSubmitted}
                  </Text>
                  <View style={styles.tagRow}>
                    {item.isConfidential && (
                      <View style={[styles.badge, { backgroundColor: colors.cardSecondary }]}>
                        <Lock size={10} color={colors.textSecondary} />
                        <Text style={[styles.badgeText, { color: colors.textSecondary }]}>Pastoral Only</Text>
                      </View>
                    )}
                    {item.isAnonymous && (
                      <View style={[styles.badge, { backgroundColor: colors.cardSecondary }]}>
                        <EyeOff size={10} color={colors.textSecondary} />
                        <Text style={[styles.badgeText, { color: colors.textSecondary }]}>Anonymous</Text>
                      </View>
                    )}
                  </View>
                </View>

                <Text style={[styles.prayerTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                {item.details ? (
                  <Text style={[styles.prayerDetails, { color: colors.textSecondary }]}>
                    {item.details}
                  </Text>
                ) : null}

                {/* Pastor Prayed Indicator */}
                {item.hasPastorPrayed && (
                  <View style={[styles.prayedBanner, { backgroundColor: '#E8F5E9' }]}>
                    <CheckCircle2 size={14} color="#2E7D32" />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#2E7D32' }}>
                      Pastor Tunde &amp; the prayer team interceded for this petition
                    </Text>
                  </View>
                )}

                <View style={[styles.cardFooter, { borderTopColor: colors.borderSubdued }]}>
                  <TouchableOpacity
                    style={styles.prayActionBtn}
                    onPress={() => incrementPrayedCount(item.id)}
                  >
                    <Heart size={16} color={colors.burgundy} fill={colors.burgundy} />
                    <Text style={[styles.prayActionText, { color: colors.burgundy }]}>
                      {item.prayedCount} {item.prayedCount === 1 ? 'person' : 'people'} joined in prayer
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>

        <BrandFooter style={{ marginTop: 12 }} />
      </ScrollView>

      {/* New Prayer Request Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                New Prayer Request
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="What are you trusting God for? (e.g. Visa favor)"
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.modalInput,
                { color: colors.textPrimary, borderColor: colors.borderSubdued, backgroundColor: colors.background },
              ]}
            />

            <TextInput
              multiline
              value={details}
              onChangeText={setDetails}
              placeholder="Details or specific scripture you are standing on..."
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.modalTextArea,
                { color: colors.textPrimary, borderColor: colors.borderSubdued, backgroundColor: colors.background },
              ]}
            />

            {/* Privacy toggles */}
            <View style={styles.togglesBox}>
              <TouchableOpacity
                style={styles.toggleRow}
                onPress={() => setIsConfidential(!isConfidential)}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: isConfidential ? colors.burgundy : 'transparent',
                      borderColor: isConfidential ? colors.burgundy : colors.border,
                    },
                  ]}
                >
                  {isConfidential && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
                <Text style={[styles.toggleText, { color: colors.textPrimary }]}>
                  Confidential (Strictly Pastor &amp; Ministerial Elders)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toggleRow}
                onPress={() => setIsAnonymous(!isAnonymous)}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: isAnonymous ? colors.burgundy : 'transparent',
                      borderColor: isAnonymous ? colors.burgundy : colors.border,
                    },
                  ]}
                >
                  {isAnonymous && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
                <Text style={[styles.toggleText, { color: colors.textPrimary }]}>
                  Submit Anonymously (Hide my name)
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.modalSubmitBtn, { backgroundColor: colors.burgundy }]}
              onPress={handleSubmit}
            >
              {submittedToast ? (
                <Text style={styles.modalSubmitBtnText}>✓ Petition Lifted to Altar!</Text>
              ) : (
                <Text style={styles.modalSubmitBtnText}>Submit to Prayer Altar</Text>
              )}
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
  assuranceCard: {
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
    gap: 10,
  },
  assuranceTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  assuranceSub: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  newRequestBtn: {
    backgroundColor: '#E5B25D',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 18,
    gap: 6,
    marginTop: 4,
  },
  newRequestBtnText: {
    color: '#3E2723',
    fontSize: 13,
    fontWeight: '700',
  },
  listSection: {
    gap: 12,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
  },
  prayersList: {
    gap: 12,
  },
  prayerCard: {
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
  prayerDate: {
    fontSize: 11,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 6,
    gap: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  prayerTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  prayerDetails: {
    fontSize: 13,
    lineHeight: 18,
  },
  prayedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    gap: 8,
  },
  cardFooter: {
    borderTopWidth: 1,
    paddingTop: 10,
  },
  prayActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prayActionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalInput: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  modalTextArea: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    height: 100,
    textAlignVertical: 'top',
  },
  togglesBox: {
    gap: 10,
    marginVertical: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: {
    fontSize: 12,
  },
  modalSubmitBtn: {
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 6,
  },
  modalSubmitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

