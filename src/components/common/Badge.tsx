import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';

interface BadgeProps {
  label: string;
  variant?: 'burgundy' | 'gold' | 'neutral' | 'success' | 'warning';
  size?: 'sm' | 'md';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'burgundy',
  size = 'md',
  style,
  textStyle,
}) => {
  const { colors } = useAppTheme();

  let bg = colors.burgundyLight;
  let textCol = colors.burgundy;

  if (variant === 'gold') {
    bg = colors.goldLight;
    textCol = colors.goldDark;
  } else if (variant === 'neutral') {
    bg = colors.cardSecondary;
    textCol = colors.textSecondary;
  } else if (variant === 'success') {
    bg = '#E8F5E9';
    textCol = '#2E7D32';
  } else if (variant === 'warning') {
    bg = '#FFF3E0';
    textCol = '#E65100';
  }

  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          paddingHorizontal: isSmall ? 8 : 12,
          paddingVertical: isSmall ? 3 : 5,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: textCol,
            fontSize: isSmall ? 11 : 12,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});

