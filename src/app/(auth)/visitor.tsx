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
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Heart, CheckCircle2, Church, Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';

const HEAR_OPTIONS = ['Friend / Family', 'Instagram / Social Media', 'YouTube Livestream', 'Billboards / Flyer', 'Living Nearby'];

export default function VisitorScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { visitorConnect } = useAuthStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [hearAbout, setHearAbout] = useState(HEAR_OPTIONS[0]);
  const [prayerRequest, setPrayerRequest] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async () => {
    await visitorConnect({
      name: name.trim() || 'Valued Visitor',
      phone: phone.trim() || '+234 800 000 0000',
      hearAbout,
      prayer: prayerRequest,
    });
    setIsSubmitted(true);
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
              onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
              style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            >
              <ArrowLeft size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {isSubmitted ? (
            /* Thank You Card */
            <View style={styles.thankYouContainer}>
              <View style={[styles.thankYouCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
                <View style={[styles.heartCircle, { backgroundColor: colors.burgundyLight }]}>
                  <Sparkles size={36} color={colors.burgundy} />
                </View>

                <Text style={[styles.thankYouTitle, { color: colors.textPrimary }]}>
                  Welcome to Ekklesia!
                </Text>

                <Text style={[styles.thankYouMessage, { color: colors.textSecondary }]}>
                  Dear {name || 'Friend'}, you are not here by accident today. We are profoundly blessed to host you!
                </Text>

                <View style={[styles.infoBanner, { backgroundColor: colors.cardSecondary }]}>
                  <Text style={[styles.infoBannerText, { color: colors.burgundy }]}>
                    🎁 Please visit the Agape Lounge right after service for your special welcome gift pack.
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.exploreBtn, { backgroundColor: colors.burgundy }]}
                  onPress={() => router.replace('/(tabs)')}
                  activeOpacity={0.88}
                >
                  <Text style={styles.exploreBtnText}>Explore Application as Guest</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* Visitor Card Form */
            <View style={styles.formContainer}>
              <View style={[styles.iconCircle, { backgroundColor: colors.goldLight }]}>
                <Heart size={30} color={colors.goldDark} />
              </View>

              <Text style={[styles.title, { color: colors.textPrimary }]}>
                First-Timer Connection
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                We would love to welcome you properly. No account or password required.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Your Name *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="e.g. Samuel Okafor"
                  placeholderTextColor={colors.textTertiary}
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Phone Number / WhatsApp *</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
                  placeholder="+234 800 000 0000"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  How did you hear about Ekklesia?
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hearOptionsRow}>
                  {HEAR_OPTIONS.map((opt) => {
                    const isSelected = hearAbout === opt;
                    return (
                      <TouchableOpacity
                        key={opt}
                        style={[
                          styles.hearPill,
                          {
                            backgroundColor: isSelected ? colors.burgundy : colors.card,
                            borderColor: isSelected ? colors.burgundy : colors.borderSubdued,
                          },
                        ]}
                        onPress={() => setHearAbout(opt)}
                      >
                        <Text
                          style={[
                            styles.hearPillText,
                            { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                          ]}
                        >
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Personal Prayer Request (Optional)
                </Text>
                <TextInput
                  multiline
                  numberOfLines={4}
                  style={[
                    styles.textArea,
                    { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary },
                  ]}
                  placeholder="How can our pastoral intercessory team pray for you this week?"
                  placeholderTextColor={colors.textTertiary}
                  value={prayerRequest}
                  onChangeText={setPrayerRequest}
                />
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, { backgroundColor: colors.burgundy }]}
                onPress={handleSubmit}
                activeOpacity={0.88}
              >
                <Text style={styles.submitBtnText}>Submit Connection Card</Text>
              </TouchableOpacity>
            </View>
          )}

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
  formContainer: {},
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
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
  hearOptionsRow: {
    gap: 8,
  },
  hearPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  hearPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  textArea: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  submitBtn: {
    paddingVertical: 15,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  thankYouContainer: {
    paddingTop: 20,
  },
  thankYouCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  heartCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  thankYouTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  thankYouMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  infoBanner: {
    padding: 14,
    borderRadius: 14,
    marginVertical: 20,
    width: '100%',
  },
  infoBannerText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  exploreBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

