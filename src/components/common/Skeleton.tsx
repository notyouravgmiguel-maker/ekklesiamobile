import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: ViewStyle | ViewStyle[];
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style }: SkeletonProps) {
  const { isDark } = useAppTheme();
  const animatedValue = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0.8,
          duration: 900,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 900,
          useNativeDriver: false,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [animatedValue]);

  const baseColor = isDark ? '#2C2227' : '#EAE6DF';
  const highlightColor = isDark ? '#3D3138' : '#F5F2EC';

  const interpolatedColor = animatedValue.interpolate({
    inputRange: [0.3, 0.8],
    outputRange: [baseColor, highlightColor],
  });

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height: height as any,
          borderRadius,
          backgroundColor: interpolatedColor,
        },
        style,
      ]}
    />
  );
}

export function SermonCardSkeleton() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
      <Skeleton width={52} height={52} borderRadius={10} />
      <View style={styles.cardContent}>
        <Skeleton width="75%" height={16} borderRadius={6} style={{ marginBottom: 6 }} />
        <Skeleton width="50%" height={12} borderRadius={4} />
      </View>
      <Skeleton width={36} height={36} borderRadius={18} />
    </View>
  );
}

export function EventCardSkeleton() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}>
      <Skeleton width={44} height={44} borderRadius={12} />
      <View style={styles.cardContent}>
        <Skeleton width="65%" height={16} borderRadius={6} style={{ marginBottom: 6 }} />
        <Skeleton width="45%" height={12} borderRadius={4} />
      </View>
      <Skeleton width={60} height={28} borderRadius={14} />
    </View>
  );
}

export function BibleVersesSkeleton() {
  return (
    <View style={{ padding: 16 }}>
      <Skeleton width="40%" height={24} borderRadius={6} style={{ marginBottom: 16 }} />
      <Skeleton width="100%" height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="92%" height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="96%" height={14} borderRadius={4} style={{ marginBottom: 16 }} />

      <Skeleton width="100%" height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="88%" height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="94%" height={14} borderRadius={4} style={{ marginBottom: 16 }} />

      <Skeleton width="100%" height={14} borderRadius={4} style={{ marginBottom: 8 }} />
      <Skeleton width="80%" height={14} borderRadius={4} style={{ marginBottom: 8 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  cardContent: {
    flex: 1,
    marginLeft: 12,
  },
});

