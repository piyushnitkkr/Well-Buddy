import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';

interface ErrorCardProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  emoji?: string;
}

export const ErrorCard: React.FC<ErrorCardProps> = ({
  title = 'Something went wrong',
  message = 'We could not load this data. Please try again.',
  onRetry,
  emoji = '⚠️',
}) => (
  <View style={styles.card}>
    <Text style={styles.emoji}>{emoji}</Text>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.message}>{message}</Text>
    {onRetry && (
      <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>
    )}
  </View>
);

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Class-based Error Boundary — catches render errors in child tree
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error.message, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <ErrorCard
          title="Oops! Something broke"
          message={this.state.error?.message || 'An unexpected error occurred.'}
          onRetry={this.handleReset}
        />
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.dangerSurface || Colors.border,
    padding: Spacing.xl, margin: Spacing.base, alignItems: 'center', gap: Spacing.md,
  },
  emoji: { fontSize: 40 },
  title: { fontFamily: FontFamily.bold, fontSize: FontSize.lg, color: Colors.textPrimary, textAlign: 'center' },
  message: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 },
  retryBtn: {
    backgroundColor: Colors.primarySurface, paddingHorizontal: Spacing.xl,
    paddingVertical: 10, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.primary + '60',
  },
  retryText: { fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: Colors.primaryLight },
});
