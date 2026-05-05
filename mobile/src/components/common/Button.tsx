import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Radius, Spacing } from '../../theme/spacing';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: string;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = true,
  style,
  textStyle,
  disabled,
  ...props
}) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const sizeStyles = {
    sm: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
    md: { paddingVertical: 14, paddingHorizontal: Spacing.xl },
    lg: { paddingVertical: 18, paddingHorizontal: Spacing['2xl'] },
  };

  const fontSizes = { sm: FontSize.sm, md: FontSize.base, lg: FontSize.md };

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled || loading}
        activeOpacity={0.85}
        style={[styles.base, fullWidth && styles.fullWidth, { opacity: disabled ? 0.5 : 1 }, style]}
        {...props}
      >
        <LinearGradient
          colors={Colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, sizeStyles[size]]}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Text style={[styles.textPrimary, { fontSize: fontSizes[size] }, textStyle]}>
              {icon ? `${icon}  ` : ''}{title}
            </Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const variantMap = {
    secondary: { bg: Colors.bgCardElevated, border: Colors.border, textColor: Colors.textPrimary },
    outline: { bg: 'transparent', border: Colors.primary, textColor: Colors.primary },
    ghost: { bg: 'transparent', border: 'transparent', textColor: Colors.textSecondary },
    danger: { bg: Colors.dangerSurface, border: Colors.danger, textColor: Colors.danger },
  };

  const v = variantMap[variant as keyof typeof variantMap];

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.base,
        fullWidth && styles.fullWidth,
        sizeStyles[size],
        { backgroundColor: v.bg, borderColor: v.border, borderWidth: 1.5, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={v.textColor} size="small" />
      ) : (
        <Text style={[styles.textBase, { fontSize: fontSizes[size], color: v.textColor }, textStyle]}>
          {icon ? `${icon}  ` : ''}{title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { width: '100%' },
  gradient: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  textPrimary: {
    fontFamily: FontFamily.semiBold,
    color: Colors.white,
    letterSpacing: 0.3,
  },
  textBase: {
    fontFamily: FontFamily.semiBold,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
});

export default Button;
