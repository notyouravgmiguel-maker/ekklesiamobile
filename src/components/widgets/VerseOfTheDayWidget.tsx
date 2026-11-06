import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
  Platform,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Sparkles, Copy, Share2, Check, BookOpen } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';

interface VerseOfTheDayWidgetProps {
  onReflectWithAi: (verse: string) => void;
}

export function VerseOfTheDayWidget({ onReflectWithAi }: VerseOfTheDayWidgetProps) {
  const { colors, isDark } = useAppTheme();
  const [copied, setCopied] = useState(false);

  const verseRef = 'Philippians 4:6-7';
  const verseText =
    'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.';

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleCopy = async () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    await Clipboard.setStringAsync(`"${verseText}" — ${verseRef}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `"${verseText}" — ${verseRef} (via Ekklesia App)`,
        title: 'Verse of the Day',
      });
    } catch {}
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: isDark ? 'rgba(197, 155, 39, 0.35)' : 'rgba(197, 155, 39, 0.25)',
        },
      ]}
    >
      {/* Top Banner Tag */}
      <View style={styles.headerRow}>
        <View style={[styles.badgePill, { backgroundColor: colors.goldLight }]}>
          <BookOpen size={12} color={colors.goldDark} />
          <Text style={[styles.badgeText, { color: colors.goldDark }]}>VERSE OF THE DAY</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.surface }]}
            onPress={handleCopy}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {copied ? (
              <Check size={14} color="#2E7D32" strokeWidth={2.5} />
            ) : (
              <Copy size={14} color={colors.textSecondary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.surface }]}
            onPress={handleShare}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Share2 size={14} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Verse Content */}
      <Text style={[styles.verseBody, { color: colors.textPrimary }]}>
        "{verseText}"
      </Text>

      <Text style={[styles.reference, { color: colors.burgundy }]}>
        — {verseRef}
      </Text>

      {/* AI Action CTA */}
      <TouchableOpacity
        style={[styles.aiReflectBtn, { backgroundColor: colors.surface, borderColor: colors.borderSubdued }]}
        onPress={() => {
          triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
          onReflectWithAi(`Reflect on ${verseRef}: "${verseText}"`);
        }}
        activeOpacity={0.8}
      >
        <Sparkles size={14} color={colors.goldDark} />
        <Text style={[styles.aiReflectText, { color: colors.textPrimary }]}>
          Reflect with Scripture Companion
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    marginBottom: 20,
    shadowColor: '#C59B27',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseBody: {
    fontSize: 14,
    lineHeight: 22,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  reference: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'right',
  },
  aiReflectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
  },
  aiReflectText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
