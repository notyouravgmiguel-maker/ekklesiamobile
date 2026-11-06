import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useAppTheme } from '../../theme/ThemeContext';

interface BrandFooterProps {
  style?: object;
  inverted?: boolean; // if rendered inside a dark card like the burgundy card or when background is dark
}

export const BrandFooter: React.FC<BrandFooterProps> = ({ style, inverted }) => {
  const { colors, isDark } = useAppTheme();

  // If inverted is true, surrounding background is dark, so use logo for dark backgrounds.
  // Otherwise, use light or dark logo based on isDark theme.
  const useDarkBgLogo = inverted || isDark;

  const logoSource = useDarkBgLogo
    ? require('../../../assets/099studios-logo-for-dark-backgrounds.png')
    : require('../../../assets/099studios-logo-for-light-backgrounds.png');

  const textColor = inverted
    ? 'rgba(255, 255, 255, 0.7)'
    : colors.textTertiary;

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.text, { color: textColor }]}>Powered by</Text>
      <Image
        source={logoSource}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="099 Studios"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 5,
  },
  text: {
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  logo: {
    width: 140,
    height: 32,
  },
});

