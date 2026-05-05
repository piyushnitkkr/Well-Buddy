// WellBuddy Design System — Typography
import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const FontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  display: 'Outfit_700Bold',
  displayMedium: 'Outfit_500Medium',
};

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 19,
  xl: 22,
  '2xl': 26,
  '3xl': 32,
  '4xl': 40,
};

export const LineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
};

export const Typography = StyleSheet.create({
  // Display (Outfit)
  displayLarge: {
    fontFamily: FontFamily.display,
    fontSize: FontSize['4xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontFamily: FontFamily.display,
    fontSize: FontSize['3xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  displaySmall: {
    fontFamily: FontFamily.displayMedium,
    fontSize: FontSize['2xl'],
    color: Colors.textPrimary,
  },

  // Headings (Inter)
  h1: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  h2: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
  },
  h3: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
  },

  // Body
  bodyLarge: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    lineHeight: FontSize.md * LineHeight.normal,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: FontSize.base * LineHeight.normal,
  },
  bodySmall: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: FontSize.sm * LineHeight.normal,
  },

  // Labels & Captions
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    letterSpacing: 0.3,
  },
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },

  // Special
  button: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    letterSpacing: 0.2,
  },
  link: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.textLink,
  },
});
