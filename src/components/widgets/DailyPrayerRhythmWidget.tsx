import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { HandHeart, CheckCircle2, Flame, Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';

const PRAYED_STORAGE_KEY = '@ekklesia_prayed_today_date';
const PRAYER_COUNT_KEY = '@ekklesia_prayer_count';

export function DailyPrayerRhythmWidget() {
  const { colors } = useAppTheme();
  const [hasPrayed, setHasPrayed] = useState(false);
  const [prayerCount, setPrayerCount] = useState(1424);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulseAnim, {
            toValue: 1.45,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0,
            duration: 1800,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.7,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulseAnim, pulseOpacity]);

  const todayKey = new Date().toISOString().split('T')[0];

  useEffect(() => {
    AsyncStorage.getItem(PRAYED_STORAGE_KEY).then((val) => {
      if (val === todayKey) setHasPrayed(true);
    });
    AsyncStorage.getItem(PRAYER_COUNT_KEY).then((val) => {
      if (val) setPrayerCount(parseInt(val, 10));
    });
  }, [todayKey]);

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleTogglePrayed = async () => {
    if (!hasPrayed) {
      triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
      const newCount = prayerCount + 1;
      setHasPrayed(true);
      setPrayerCount(newCount);
      await AsyncStorage.setItem(PRAYED_STORAGE_KEY, todayKey);
      await AsyncStorage.setItem(PRAYER_COUNT_KEY, newCount.toString());
    } else {
      triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
      const newCount = Math.max(0, prayerCount - 1);
      setHasPrayed(false);
      setPrayerCount(newCount);
      await AsyncStorage.removeItem(PRAYED_STORAGE_KEY);
      await AsyncStorage.setItem(PRAYER_COUNT_KEY, newCount.toString());
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: hasPrayed ? '#2E7D32' : colors.borderSubdued,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: hasPrayed ? 'rgba(46,125,50,0.12)' : colors.burgundyLight },
            ]}
          >
            {hasPrayed ? (
              <CheckCircle2 size={16} color="#2E7D32" />
            ) : (
              <HandHeart size={16} color={colors.burgundy} />
            )}
          </View>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Daily Prayer Rhythm
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {hasPrayed ? 'You joined today’s prayer' : 'Focus: Peace & Divine Guidance'}
            </Text>
          </View>
        </View>

        {/* Radiant Pulse Indicator */}
        <View style={styles.pulseContainer}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                borderColor: hasPrayed ? '#2E7D32' : colors.gold,
                transform: [{ scale: pulseAnim }],
                opacity: pulseOpacity,
              },
            ]}
          />
          <View
            style={[
              styles.pulseDot,
              { backgroundColor: hasPrayed ? '#2E7D32' : colors.gold },
            ]}
          />
        </View>
      </View>

      {/* Prayer Count & Amen CTA */}
      <View style={styles.actionRow}>
        <View style={styles.countInfo}>
          <Flame size={14} color={colors.goldDark} />
          <Text style={[styles.countText, { color: colors.textSecondary }]}>
            <Text style={{ fontWeight: '800', color: colors.textPrimary }}>
              {prayerCount.toLocaleString()}
            </Text>{' '}
            members praying today
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.amenBtn,
            {
              backgroundColor: hasPrayed ? '#2E7D32' : colors.burgundy,
            },
          ]}
          onPress={handleTogglePrayed}
          activeOpacity={0.85}
        >
          {hasPrayed ? (
            <CheckCircle2 size={14} color="#FFFFFF" />
          ) : (
            <Sparkles size={14} color="#FFFFFF" />
          )}
          <Text style={styles.amenBtnText}>
            {hasPrayed ? 'Prayed ✓' : 'Amen • Prayed'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    marginBottom: 20,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  pulseContainer: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  countInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  countText: {
    fontSize: 11,
  },
  amenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  amenBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
