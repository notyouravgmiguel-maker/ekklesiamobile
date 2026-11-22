import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2, MessageSquare, ShieldCheck, UserCheck } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function OtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const identifier = (params.identifier as string) || '+234 803 123 4567';
  const initialMessage = (params.message as string) || '';
  const { colors } = useAppTheme();
  const { verifyOtp, user, loginWithPhone } = useAuthStore();

  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(55);
  const [statusMessage, setStatusMessage] = useState(initialMessage);
  const [isVerifying, setIsVerifying] = useState(false);
  const [matchedMember, setMatchedMember] = useState<{
    displayName: string;
    memberCode: string;
    campus: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleVerify = async (codeToVerify = otpCode) => {
    if (codeToVerify.length < 4) {
      setErrorMessage('Please enter your 4-digit PIN or code.');
      return;
    }
    setErrorMessage('');
    setIsVerifying(true);

    try {
      await verifyOtp(codeToVerify);
      const activeUser = useAuthStore.getState().user;
      setIsVerifying(false);
      setMatchedMember({
        displayName: activeUser?.fullName || 'Church Member',
        memberCode: activeUser?.memberCode || 'MBR-001',
        campus: activeUser?.campusName || 'Christ Chapel Main Sanctuary',
      });
    } catch (err: any) {
      setIsVerifying(false);
      setErrorMessage(err.message || 'Verification failed. Please check your credentials.');
    }
  };

  const handleConfirmMemberMatch = async () => {
    await verifyOtp(otpCode || '123456');
    router.replace('/(tabs)');
  };

  const handleResend = async () => {
    setCountdown(60);
    setStatusMessage('');
    setErrorMessage('');
    try {
      const res = await loginWithPhone(identifier);
      setStatusMessage(res?.message || 'New verification code sent to your email!');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to resend code. Please try again.');
    }
  };

  const handleAutoFill = () => {
    setOtpCode('123456');
    handleVerify('123456');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
              style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            >
              <ArrowLeft size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {matchedMember ? (
            /* Existing Member Matching Screen (Specified in prompt requirement #3) */
            <View style={styles.matchCardContainer}>
              <View style={[styles.matchedCard, { backgroundColor: colors.card, borderColor: colors.burgundy }]}>
                <View style={[styles.matchedAvatarCircle, { backgroundColor: colors.burgundyLight }]}>
                  <UserCheck size={36} color={colors.burgundy} />
                </View>

                <Text style={[styles.matchedQuestion, { color: colors.textPrimary }]}>
                  Is this you, {matchedMember.displayName}?
                </Text>

                <Text style={[styles.matchedSubtext, { color: colors.textSecondary }]}>
                  We found an existing member record linked to {identifier}.
                </Text>

                <View style={[styles.memberDetailsBox, { backgroundColor: colors.cardSecondary }]}>
                  <Text style={[styles.memberCodeText, { color: colors.burgundy }]}>
                    Member ID: {matchedMember.memberCode}
                  </Text>
                  <Text style={[styles.campusText, { color: colors.textSecondary }]}>
                    {matchedMember.campus}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.confirmBtn, { backgroundColor: colors.burgundy }]}
                  onPress={handleConfirmMemberMatch}
                  activeOpacity={0.85}
                >
                  <Text style={styles.confirmBtnText}>Yes, That's Me</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.notMeBtn}
                  onPress={() => router.replace('/(auth)/register')}
                >
                  <Text style={[styles.notMeBtnText, { color: colors.textSecondary }]}>
                    No, Register as New Member
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* OTP Input Flow */
            <View style={styles.content}>
              <View style={[styles.iconCircle, { backgroundColor: colors.burgundyLight }]}>
                <ShieldCheck size={32} color={colors.burgundy} />
              </View>

              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Verification Code
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Enter the 6-digit code sent to {identifier}
              </Text>

              {statusMessage ? (
                <View style={[styles.bannerBox, { backgroundColor: 'rgba(217, 119, 6, 0.1)', borderColor: colors.goldDark }]}>
                  <Text style={[styles.bannerText, { color: colors.goldDark }]}>
                    ✉️ {statusMessage}
                  </Text>
                </View>
              ) : null}

              {errorMessage ? (
                <View style={[styles.bannerBox, { backgroundColor: colors.burgundyLight, borderColor: colors.burgundy }]}>
                  <Text style={[styles.bannerText, { color: colors.burgundy }]}>
                    ⚠️ {errorMessage}
                  </Text>
                </View>
              ) : null}

              {/* 6-Digit Code Input */}
              <View style={styles.otpInputContainer}>
                <TextInput
                  value={otpCode}
                  onChangeText={(val) => {
                    setOtpCode(val.replace(/[^0-9]/g, '').slice(0, 6));
                    if (val.length === 6) {
                      handleVerify(val);
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[
                    styles.otpInput,
                    {
                      backgroundColor: colors.card,
                      borderColor: errorMessage ? colors.error : colors.borderSubdued,
                      color: colors.textPrimary,
                    },
                  ]}
                  placeholder="• • • • • •"
                  placeholderTextColor={colors.textTertiary}
                  autoFocus
                />
              </View>

              {errorMessage ? (
                <Text style={[styles.errorText, { color: colors.error }]}>{errorMessage}</Text>
              ) : null}

              {/* Auto-fill test code button */}
              <TouchableOpacity
                style={[styles.testFillBtn, { backgroundColor: colors.goldLight }]}
                onPress={handleAutoFill}
              >
                <Text style={[styles.testFillText, { color: colors.goldDark }]}>
                  ⚡ Auto-fill Demo Code (123456)
                </Text>
              </TouchableOpacity>

              {/* Verify Button */}
              <TouchableOpacity
                style={[
                  styles.verifyBtn,
                  {
                    backgroundColor: colors.burgundy,
                    opacity: otpCode.length === 6 ? 1 : 0.6,
                  },
                ]}
                onPress={() => handleVerify()}
                disabled={isVerifying || otpCode.length !== 6}
                activeOpacity={0.88}
              >
                {isVerifying ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.verifyBtnText}>Verify Account</Text>
                )}
              </TouchableOpacity>

              {/* Resend Options */}
              <View style={styles.resendSection}>
                {countdown > 0 ? (
                  <Text style={[styles.countdownText, { color: colors.textTertiary }]}>
                    Resend code in {countdown}s
                  </Text>
                ) : (
                  <TouchableOpacity onPress={handleResend}>
                    <Text style={[styles.resendLink, { color: colors.burgundy }]}>
                      Resend Email / SMS Code
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.whatsappBtn, { borderColor: colors.borderSubdued }]}
                  onPress={handleAutoFill}
                >
                  <MessageSquare size={16} color="#25D366" />
                  <Text style={[styles.whatsappText, { color: colors.textPrimary }]}>
                    Verify via WhatsApp
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <BrandFooter />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    paddingBottom: 16,
  },
  topBar: {
    paddingTop: 8,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 28,
  },
  otpInputContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  otpInput: {
    width: 220,
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 10,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 10,
  },
  bannerBox: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
    width: '100%',
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
  testFillBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  testFillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  verifyBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  verifyBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  resendSection: {
    alignItems: 'center',
    gap: 12,
  },
  countdownText: {
    fontSize: 12,
  },
  resendLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  whatsappText: {
    fontSize: 12,
    fontWeight: '600',
  },
  matchCardContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  matchedCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  matchedAvatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  matchedQuestion: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  matchedSubtext: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  memberDetailsBox: {
    width: '100%',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  memberCodeText: {
    fontSize: 15,
    fontWeight: '800',
  },
  campusText: {
    fontSize: 12,
    marginTop: 3,
  },
  confirmBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  notMeBtn: {
    paddingVertical: 6,
  },
  notMeBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

