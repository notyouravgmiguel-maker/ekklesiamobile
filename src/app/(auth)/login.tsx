import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Church, Phone, Mail, ArrowRight, UserPlus, Compass } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';
import { fetchChurchSettings } from '../../services/endpoints';
import { Image } from 'react-native';

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { loginWithPhone, quickLoginAs } = useAuthStore();

  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('08138120430');
  const [email, setEmail] = useState('jurinanoha0620@outlook.com');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [churchName, setChurchName] = useState('Christ Chapel');
  const [churchLogo, setChurchLogo] = useState<string | null>(null);

  React.useEffect(() => {
    fetchChurchSettings()
      .then((s) => {
        if (s?.churchName) setChurchName(s.churchName);
        if (s?.logoUrl) setChurchLogo(s.logoUrl);
      })
      .catch(() => {});
  }, []);

  const handleQuickDemoLogin = (account: 'grace' | 'pastor' | 'visitor') => {
    quickLoginAs(account);
    router.replace('/(tabs)');
  };

  const getNormalizedIdentifier = () => {
    if (authMethod === 'email') return email.trim();
    let p = phone.trim().replace(/\s+/g, '');
    if (p.startsWith('+234')) {
      p = '0' + p.slice(4);
    } else if (p.startsWith('234')) {
      p = '0' + p.slice(3);
    } else if (!p.startsWith('0') && p.length === 10) {
      p = '0' + p;
    }
    return p;
  };

  const handleSendOtp = async () => {
    const identifier = getNormalizedIdentifier();
    if (!identifier) {
      setErrorMessage('Please enter your phone number or email.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await loginWithPhone(identifier);
      setLoading(false);
      router.push({
        pathname: '/(auth)/otp',
        params: {
          identifier,
          method: authMethod,
          message: res?.message || 'Verification code sent!',
        },
      });
    } catch (err: any) {
      setLoading(false);
      const msg = err?.message || 'Failed to connect to church server. Please check your network.';
      setErrorMessage(msg);
    }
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
          {/* Logo Brand Header */}
          <View style={styles.header}>
            {churchLogo ? (
              <Image
                source={{ uri: churchLogo }}
                style={{ width: 56, height: 56, borderRadius: 14, marginBottom: 12 }}
                resizeMode="contain"
              />
            ) : (
              <View style={[styles.iconCircle, { backgroundColor: colors.burgundyLight }]}>
                <Church size={32} color={colors.burgundy} />
              </View>
            )}
            <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>{churchName}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Welcome to the family. Sign in to your member account.
            </Text>
          </View>

          {/* Three Paths Segment */}
          <View style={styles.pathsSection}>
            {/* Quick 1-Tap Test Accounts */}
            <View style={[styles.quickAccountsCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
              <Text style={[styles.quickAccountsTitle, { color: colors.accent }]}>
                ⚡ FAST 1-TAP DEMO SIGN IN
              </Text>
              <View style={styles.quickAccountsRow}>
                <TouchableOpacity
                  style={[styles.quickAccountChip, { backgroundColor: colors.burgundyLight, borderColor: colors.burgundy }]}
                  onPress={() => handleQuickDemoLogin('grace')}
                >
                  <Text style={[styles.quickAccountText, { color: colors.burgundy }]}>Grace (Member)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.quickAccountChip, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
                  onPress={() => handleQuickDemoLogin('pastor')}
                >
                  <Text style={[styles.quickAccountText, { color: colors.textPrimary }]}>Pastor Tunde</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.quickAccountChip, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
                  onPress={() => handleQuickDemoLogin('visitor')}
                >
                  <Text style={[styles.quickAccountText, { color: colors.textPrimary }]}>Guest Pass</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={[styles.pathsHeader, { color: colors.textTertiary, marginTop: 12 }]}>
              OR ENTER YOUR CREDENTIALS
            </Text>

            {/* Path 1: Already a member (active container) */}
            <View style={[styles.activePathCard, { backgroundColor: colors.card, borderColor: colors.burgundy }]}>
              <View style={styles.pathHeaderRow}>
                <Text style={[styles.pathTitle, { color: colors.burgundy }]}>
                  1. I'm already a member
                </Text>
                <View style={[styles.activeDot, { backgroundColor: colors.burgundy }]} />
              </View>

              {/* Method Switch: Phone vs Email */}
              <View style={[styles.methodSwitcher, { backgroundColor: colors.cardSecondary }]}>
                <TouchableOpacity
                  style={[
                    styles.methodTab,
                    authMethod === 'phone' && { backgroundColor: colors.card, shadowColor: '#000', elevation: 2 },
                  ]}
                  onPress={() => setAuthMethod('phone')}
                >
                  <Phone size={14} color={authMethod === 'phone' ? colors.burgundy : colors.textSecondary} />
                  <Text
                    style={[
                      styles.methodTabText,
                      { color: authMethod === 'phone' ? colors.burgundy : colors.textSecondary },
                    ]}
                  >
                    Phone (+234)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.methodTab,
                    authMethod === 'email' && { backgroundColor: colors.card, shadowColor: '#000', elevation: 2 },
                  ]}
                  onPress={() => setAuthMethod('email')}
                >
                  <Mail size={14} color={authMethod === 'email' ? colors.burgundy : colors.textSecondary} />
                  <Text
                    style={[
                      styles.methodTabText,
                      { color: authMethod === 'email' ? colors.burgundy : colors.textSecondary },
                    ]}
                  >
                    Email
                  </Text>
                </TouchableOpacity>
              </View>

              {authMethod === 'phone' ? (
                <View style={[styles.phoneInputRow, { borderColor: colors.borderSubdued }]}>
                  <View style={[styles.countryCodeBox, { backgroundColor: colors.cardSecondary }]}>
                    <Text style={[styles.flagText]}>🇳🇬</Text>
                    <Text style={[styles.countryCodeText, { color: colors.textPrimary }]}>+234</Text>
                  </View>
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="803 000 0000"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>
              ) : (
                <View style={[styles.emailInputRow, { borderColor: colors.borderSubdued }]}>
                  <Mail size={18} color={colors.textTertiary} />
                  <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="your.email@example.com"
                    placeholderTextColor={colors.textTertiary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
              )}

              {errorMessage ? (
                <View style={[styles.errorBox, { backgroundColor: colors.burgundyLight, borderColor: colors.burgundy }]}>
                  <Text style={[styles.errorText, { color: colors.burgundy }]}>{errorMessage}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: colors.burgundy }]}
                onPress={handleSendOtp}
                disabled={loading}
                activeOpacity={0.88}
              >
                <Text style={styles.submitButtonText}>
                  {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                </Text>
                <ArrowRight size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Path 2: New Member Registration */}
            <TouchableOpacity
              style={[styles.pathOptionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
              onPress={() => router.push('/(auth)/register')}
              activeOpacity={0.8}
            >
              <View style={styles.pathIconWrapper}>
                <UserPlus size={20} color={colors.burgundy} />
              </View>
              <View style={styles.pathTextWrapper}>
                <Text style={[styles.pathOptionTitle, { color: colors.textPrimary }]}>
                  2. I'm new here
                </Text>
                <Text style={[styles.pathOptionSubtitle, { color: colors.textSecondary }]}>
                  Create your member profile &amp; join a family
                </Text>
              </View>
              <ArrowRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>

            {/* Path 3: First-Timer Connection */}
            <TouchableOpacity
              style={[styles.pathOptionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
              onPress={() => router.push('/(auth)/visitor')}
              activeOpacity={0.8}
            >
              <View style={styles.pathIconWrapper}>
                <Compass size={20} color={colors.goldDark} />
              </View>
              <View style={styles.pathTextWrapper}>
                <Text style={[styles.pathOptionTitle, { color: colors.textPrimary }]}>
                  3. Just visiting
                </Text>
                <Text style={[styles.pathOptionSubtitle, { color: colors.textSecondary }]}>
                  First-timer connection card (no password needed)
                </Text>
              </View>
              <ArrowRight size={16} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <BrandFooter style={{ marginTop: 24 }} />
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
    paddingTop: 16,
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
    lineHeight: 18,
  },
  pathsSection: {
    gap: 14,
  },
  quickAccountsCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 4,
  },
  quickAccountsTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  quickAccountsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickAccountChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAccountText: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  pathsHeader: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  activePathCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
  },
  pathHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  pathTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  methodSwitcher: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  methodTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  methodTabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
  },
  countryCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 6,
  },
  flagText: {
    fontSize: 16,
  },
  countryCodeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emailInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  errorBox: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 20,
    gap: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  pathOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 14,
  },
  pathIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F7F3EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pathTextWrapper: {
    flex: 1,
  },
  pathOptionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  pathOptionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});

