import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  Share2,
  BookMarked,
  BookOpen,
  Heart,
  Quote,
  CheckCircle2,
  Send,
  MessageSquare,
  Sun,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useLiveDevotionStore, useChurchSettingsStore } from '../../store/liveStores';
import { askAI } from '../../services/endpoints';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function DailyDevotionScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const { devotion, isLoading, fetchTodayDevotion } = useLiveDevotionStore();
  const { settings } = useChurchSettingsStore();

  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showAiStudy, setShowAiStudy] = useState(false);

  useEffect(() => {
    fetchTodayDevotion();
  }, []);

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleShare = async () => {
    if (!devotion) return;
    triggerHaptic();
    try {
      await Share.share({
        title: `${devotion.title} - ${settings.churchName} Daily Devotion`,
        message: `📖 *${devotion.title}*\n_${settings.churchName} Daily Devotion_\n\n*Scripture:* ${devotion.scriptureRef}\n"${devotion.scriptureText}"\n\n*Message:* ${devotion.message}\n\n*Prayer:* ${devotion.prayer}\n\n*Daily Thought:* ${devotion.thoughtOfDay}`,
      });
    } catch (e) {}
  };

  const handleAskAiStudy = async (questionPreset?: string) => {
    if (!devotion) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setIsAiLoading(true);
    setShowAiStudy(true);

    const question = questionPreset || 'Give me 3 practical ways I can apply this scripture to my life today and a personalized prayer.';
    
    try {
      const response = await askAI(
        `Today's Devotion Scripture: ${devotion.scriptureRef} - "${devotion.scriptureText}"\nDevotional Message: ${devotion.message}\nUser Question: ${question}`,
        {
          system: `You are an anointed, caring pastor at ${settings.churchName}. Provide an encouraging, biblical, and highly practical 2-3 paragraph answer to help the believer apply God's Word today. Conclude with a 1-sentence blessing in Jesus' name.`,
        }
      );
      setAiAnswer(response);
    } catch (err: any) {
      setAiAnswer('Heaven is always with you. Meditate on ' + devotion.scriptureRef + ' throughout today and know that God goes ahead of you.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Top Header Navigation Bar */}
      <View style={[styles.topBar, { borderBottomColor: colors.borderSubdued }]}>
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.push('/(tabs)/profile'))}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          activeOpacity={0.8}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.topCenter}>
          <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Daily Devotion</Text>
          <Text style={[styles.screenSub, { color: colors.textSecondary }]}>{settings.churchName}</Text>
        </View>

        <TouchableOpacity
          onPress={handleShare}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          activeOpacity={0.8}
        >
          <Share2 size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.burgundy} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading today's devotional word...</Text>
        </View>
      ) : !devotion ? (
        <View style={styles.centerBox}>
          <BookOpen size={40} color={colors.textTertiary} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Devotion Available</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>Check back later or refresh from the admin dashboard.</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' },
          ]}
        >
          {/* Top Pill Badges */}
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: colors.cardSecondary }]}>
              <Text style={[styles.badgeText, { color: colors.burgundy }]}>
                {devotion.dateFormatted || devotion.date}
              </Text>
            </View>

            <View style={[styles.aiBadge, { backgroundColor: 'rgba(197,155,39,0.15)' }]}>
              <BookMarked size={12} color={colors.goldDark} />
              <Text style={[styles.aiBadgeText, { color: colors.goldDark }]}>Pastoral Word</Text>
            </View>
          </View>

          {/* Devotion Main Title */}
          <Text style={[styles.devotionTitle, { color: colors.textPrimary }]}>
            {devotion.title}
          </Text>

          {/* Scripture Card */}
          <View style={[styles.scriptureCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <View style={styles.scriptureHeader}>
              <View style={styles.refWrap}>
                <BookOpen size={16} color={colors.burgundy} />
                <Text style={[styles.scriptureRef, { color: colors.burgundy }]}>
                  {devotion.scriptureRef}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/bible')}
                style={styles.bibleLink}
              >
                <Text style={[styles.bibleLinkText, { color: colors.goldDark }]}>Open Bible &gt;</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.scriptureText, { color: colors.textPrimary }]}>
              &ldquo;{devotion.scriptureText}&rdquo;
            </Text>
          </View>

          {/* Devotional Meditation / Message */}
          <View style={styles.messageBlock}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>DAILY MEDITATION</Text>
            <Text style={[styles.messageText, { color: colors.textPrimary }]}>
              {devotion.message}
            </Text>
          </View>

          {/* Daily Thought / Quote */}
          {!!devotion.thoughtOfDay && (
            <View style={[styles.quoteCard, { backgroundColor: colors.cardSecondary, borderColor: colors.borderSubdued }]}>
              <Quote size={20} color={colors.burgundy} style={styles.quoteIcon} />
              <Text style={[styles.quoteText, { color: colors.textPrimary }]}>
                {devotion.thoughtOfDay}
              </Text>
            </View>
          )}

          {/* Daily Faith Confession */}
          {!!devotion.confession && (
            <View style={[styles.confessionCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
              <View style={styles.confessionHeader}>
                <CheckCircle2 size={16} color="#16A34A" />
                <Text style={[styles.confessionTitle, { color: colors.textPrimary }]}>Faith Confession of the Day</Text>
              </View>
              <Text style={[styles.confessionText, { color: colors.textSecondary }]}>
                {devotion.confession}
              </Text>
            </View>
          )}

          {/* Heartfelt Prayer of the Day */}
          <View style={[styles.prayerCard, { backgroundColor: colors.burgundyLight || 'rgba(128,0,32,0.08)', borderColor: colors.burgundy }]}>
            <View style={styles.prayerHeader}>
              <Heart size={16} color={colors.burgundy} />
              <Text style={[styles.prayerTitle, { color: colors.burgundy }]}>Prayer of the Day</Text>
            </View>
            <Text style={[styles.prayerText, { color: colors.textPrimary }]}>
              {devotion.prayer}
            </Text>
          </View>

          {/* Pastoral Study Companion Section */}
          <View style={[styles.aiSection, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
            <View style={styles.aiSectionHeader}>
              <View style={styles.aiHeaderLeft}>
                <BookMarked size={18} color={colors.goldDark} />
                <Text style={[styles.aiSectionTitle, { color: colors.textPrimary }]}>Pastoral Study Companion</Text>
              </View>
              <View style={[styles.aiPill, { backgroundColor: 'rgba(197,155,39,0.12)' }]}>
                <Text style={[styles.aiPillText, { color: colors.goldDark }]}>Scripture Study</Text>
              </View>
            </View>

            {devotion.aiInsights ? (
              <View style={[styles.aiInsightsBox, { backgroundColor: colors.cardSecondary }]}>
                <Text style={[styles.aiInsightsTitle, { color: colors.textPrimary }]}>Original Language & Historical Context:</Text>
                <Text style={[styles.aiInsightsBody, { color: colors.textSecondary }]}>
                  {devotion.aiInsights}
                </Text>
              </View>
            ) : null}

            {showAiStudy && (
              <View style={[styles.aiResultBox, { backgroundColor: colors.cardSecondary }]}>
                {isAiLoading ? (
                  <View style={styles.aiLoadingWrap}>
                    <ActivityIndicator size="small" color={colors.burgundy} />
                    <Text style={[styles.aiLoadingText, { color: colors.textSecondary }]}>Consulting scriptural commentary & pastoral reflections...</Text>
                  </View>
                ) : (
                  <Text style={[styles.aiResultText, { color: colors.textPrimary }]}>
                    {aiAnswer}
                  </Text>
                )}
              </View>
            )}

            {/* Quick Action Buttons */}
            <View style={styles.aiActionRow}>
              <TouchableOpacity
                style={[styles.aiActionBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.borderSubdued }]}
                onPress={() => handleAskAiStudy('Explain the historical context and Greek/Hebrew keyword of this verse in plain terms.')}
                disabled={isAiLoading}
              >
                <BookOpen size={13} color={colors.goldDark} />
                <Text style={[styles.aiActionBtnText, { color: colors.textPrimary }]}>Historical Context</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.aiActionBtn, { backgroundColor: colors.cardSecondary, borderColor: colors.borderSubdued }]}
                onPress={() => handleAskAiStudy('Give me 3 practical ways to live out this scripture today.')}
                disabled={isAiLoading}
              >
                <CheckCircle2 size={13} color="#16A34A" />
                <Text style={[styles.aiActionBtnText, { color: colors.textPrimary }]}>Practical Life Steps</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.aiActionBtn, { backgroundColor: colors.burgundy, borderColor: colors.burgundy }]}
                onPress={() => handleAskAiStudy('Write a personal intercession prayer for me and my family based on this verse.')}
                disabled={isAiLoading}
              >
                <Heart size={13} color="#FFFFFF" />
                <Text style={[styles.aiActionBtnText, { color: '#FFFFFF' }]}>Personal Prayer</Text>
              </TouchableOpacity>
            </View>
          </View>

          <BrandFooter style={{ marginTop: 28, marginBottom: 8 }} />
          <View style={{ height: 60 }} />
        </ScrollView>
      )}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCenter: {
    alignItems: 'center',
  },
  screenTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  screenSub: {
    fontSize: 11,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '500',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 260,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  aiBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  devotionTitle: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 32,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  scriptureCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  scriptureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  refWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scriptureRef: {
    fontSize: 14,
    fontWeight: '800',
  },
  bibleLink: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  bibleLinkText: {
    fontSize: 11,
    fontWeight: '700',
  },
  scriptureText: {
    fontSize: 15,
    fontStyle: 'italic',
    lineHeight: 24,
    fontWeight: '500',
  },
  messageBlock: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 26,
    fontWeight: '400',
  },
  quoteCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    position: 'relative',
  },
  quoteIcon: {
    marginBottom: 6,
    opacity: 0.7,
  },
  quoteText: {
    fontSize: 14,
    fontWeight: '600',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  confessionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  confessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  confessionTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  confessionText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  prayerCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  prayerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  prayerTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  prayerText: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '500',
  },
  aiSection: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  aiSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  aiHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aiSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  aiPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  aiPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  aiInsightsBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  aiInsightsTitle: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  aiInsightsBody: {
    fontSize: 12,
    lineHeight: 18,
  },
  aiResultBox: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  aiLoadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  aiLoadingText: {
    fontSize: 12,
  },
  aiResultText: {
    fontSize: 13,
    lineHeight: 22,
  },
  aiActionRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  aiActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  aiActionBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
