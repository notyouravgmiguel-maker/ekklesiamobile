import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Check, Camera, ShieldCheck, ChevronRight } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';

const GENDERS = ['Female', 'Male', 'Other'] as const;

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { registerMember } = useAuthStore();

  const [step, setStep] = useState(1);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('1234');
  const [email, setEmail] = useState('');
  const [anniversary, setAnniversary] = useState('');
  const [ndpaConsent, setNdpaConsent] = useState(true);
  const [smsConsent, setSmsConsent] = useState(true);
  const [whatsAppConsent, setWhatsAppConsent] = useState(true);
  const [avatarUri, setAvatarUri] = useState(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'
  );

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    await registerMember({
      fullName: fullName.trim() || 'New Member',
      phone: phone.trim() || '08031234567',
      dateOfBirth: dateOfBirth || '14 May 1995',
      gender,
      address: address || 'Lagos, Nigeria',
      email: email || 'member@ekklesia.ng',
      weddingAnniversary: anniversary,
      avatarUrl: avatarUri,
      appPin: pin.trim() || '1234',
    });
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => (step > 1 ? setStep(step - 1) : (router.canGoBack() ? router.back() : router.push('/(auth)/login')))}
              style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            >
              <ArrowLeft size={20} color={colors.textPrimary} />
            </TouchableOpacity>

            <View style={styles.stepBadge}>
              <Text style={[styles.stepBadgeText, { color: colors.burgundy }]}>
                STEP {step} OF 3
              </Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={[styles.progressTrack, { backgroundColor: colors.borderSubdued }]}>
            <View
              style={[
                styles.progressBar,
                { width: `${(step / 3) * 100}%`, backgroundColor: colors.burgundy },
              ]}
            />
          </View>

          {/* Step 1: Personal Details */}
          {step === 1 && (
            <View style={styles.stepContainer}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Tell us about yourself
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Step into community. Let us know who you are.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Full Name *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="e.g. Grace Adeyemi"
                  placeholderTextColor={colors.textTertiary}
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Date of Birth *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="e.g. 14 May 1992"
                  placeholderTextColor={colors.textTertiary}
                  value={dateOfBirth}
                  onChangeText={setDateOfBirth}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Gender</Text>
                <View style={styles.genderRow}>
                  {GENDERS.map((g) => (
                    <TouchableOpacity
                      key={g}
                      style={[
                        styles.genderPill,
                        {
                          backgroundColor: gender === g ? colors.burgundy : colors.card,
                          borderColor: gender === g ? colors.burgundy : colors.borderSubdued,
                        },
                      ]}
                      onPress={() => setGender(g)}
                    >
                      <Text
                        style={[
                          styles.genderText,
                          { color: gender === g ? '#FFFFFF' : colors.textPrimary },
                        ]}
                      >
                        {g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Step 2: Contact & Family */}
          {step === 2 && (
            <View style={styles.stepContainer}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Contact &amp; Location
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Helps us connect you with your local cell fellowship.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Phone Number *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="e.g. 0803 123 4567"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Create 4-Digit Security PIN *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary, letterSpacing: 4, fontWeight: '700' }]}
                  placeholder="1234"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={pin}
                  onChangeText={setPin}
                />
                <Text style={{ fontSize: 11, color: colors.textTertiary, marginTop: 4 }}>
                  Use this PIN to quickly sign in anytime on mobile or desktop.
                </Text>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Residential Address *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="e.g. 14 Victoria Island, Lagos"
                  placeholderTextColor={colors.textTertiary}
                  value={address}
                  onChangeText={setAddress}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Email Address *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="e.g. grace@example.com"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Wedding Anniversary (Optional)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="e.g. 20 November"
                  placeholderTextColor={colors.textTertiary}
                  value={anniversary}
                  onChangeText={setAnniversary}
                />
              </View>
            </View>
          )}

          {/* Step 3: Photo & Privacy Consent */}
          {step === 3 && (
            <View style={styles.stepContainer}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Photo &amp; Privacy Consent
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Finalize your digital church membership badge.
              </Text>

              {/* Avatar Selector */}
              <View style={styles.avatarSection}>
                <Image source={{ uri: avatarUri }} style={styles.avatarPreview} />
                <TouchableOpacity
                  style={[styles.cameraBadge, { backgroundColor: colors.burgundy }]}
                  onPress={() => {
                    // Cycles sample photo
                    setAvatarUri(
                      avatarUri.includes('photo-1534528741775')
                        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80'
                        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'
                    );
                  }}
                >
                  <Camera size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {/* NDPA Privacy & Consents Box */}
              <View style={[styles.consentBox, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
                <View style={styles.ndpaHeaderRow}>
                  <ShieldCheck size={18} color={colors.burgundy} />
                  <Text style={[styles.ndpaTitle, { color: colors.textPrimary }]}>
                    Nigerian Data Protection Act (NDPA)
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.consentItem}
                  onPress={() => setNdpaConsent(!ndpaConsent)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: ndpaConsent ? colors.burgundy : 'transparent',
                        borderColor: ndpaConsent ? colors.burgundy : colors.border,
                      },
                    ]}
                  >
                    {ndpaConsent && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                  <Text style={[styles.consentText, { color: colors.textPrimary }]}>
                    I consent to Ekklesia processing my data strictly for pastoral care &amp; member records. (Required)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.consentItem}
                  onPress={() => setSmsConsent(!smsConsent)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: smsConsent ? colors.burgundy : 'transparent',
                        borderColor: smsConsent ? colors.burgundy : colors.border,
                      },
                    ]}
                  >
                    {smsConsent && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                  <Text style={[styles.consentText, { color: colors.textPrimary }]}>
                    Receive service reminders &amp; announcements via SMS
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.consentItem}
                  onPress={() => setWhatsAppConsent(!whatsAppConsent)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: whatsAppConsent ? colors.burgundy : 'transparent',
                        borderColor: whatsAppConsent ? colors.burgundy : colors.border,
                      },
                    ]}
                  >
                    {whatsAppConsent && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                  <Text style={[styles.consentText, { color: colors.textPrimary }]}>
                    Receive bulletin &amp; audio devotionals via WhatsApp
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Action Button */}
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: colors.burgundy }]}
            onPress={handleNext}
            activeOpacity={0.88}
          >
            <Text style={styles.nextBtnText}>
              {step === 3 ? 'Complete Registration' : 'Continue'}
            </Text>
            <ChevronRight size={18} color="#FFFFFF" />
          </TouchableOpacity>

          <BrandFooter style={{ marginTop: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingBottom: 24,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  stepBadge: {
    backgroundColor: '#F7EDEF',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  stepBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    marginBottom: 24,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  stepContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: 24,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 10,
  },
  genderPill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderText: {
    fontSize: 13,
    fontWeight: '600',
  },
  avatarSection: {
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 24,
  },
  avatarPreview: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#E5DFD7',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  consentBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  ndpaHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  ndpaTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  consentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  consentText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 22,
    gap: 8,
  },
  nextBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

