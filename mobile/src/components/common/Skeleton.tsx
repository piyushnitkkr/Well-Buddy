import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';
import { Colors } from '../../theme/colors';
import { Radius, Spacing } from '../../theme/spacing';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

// ── Single animated shimmer bar ───────────────────────────────────────────────
export const SkeletonBar: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius = Radius.md,
  style,
}) => {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: Colors.border, opacity },
        style,
      ]}
    />
  );
};

// ── Medicine card skeleton ─────────────────────────────────────────────────────
export const MedicineCardSkeleton: React.FC = () => (
  <View style={styles.medicineCard}>
    <View style={styles.medicineLeft}>
      <SkeletonBar width={40} height={40} borderRadius={12} />
    </View>
    <View style={styles.medicineBody}>
      <SkeletonBar width="60%" height={16} style={{ marginBottom: 8 }} />
      <SkeletonBar width="40%" height={12} />
    </View>
    <SkeletonBar width={60} height={32} borderRadius={Radius.lg} />
  </View>
);

// ── Dashboard stats skeleton ──────────────────────────────────────────────────
export const DashboardSkeleton: React.FC = () => (
  <View style={styles.dashBody}>
    {/* Fit widget */}
    <SkeletonBar width="100%" height={80} borderRadius={Radius.xl} style={{ marginBottom: Spacing.xl }} />
    {/* Stat pills */}
    <View style={styles.pillRow}>
      {[1,2,3,4].map(i => <SkeletonBar key={i} width="22%" height={80} borderRadius={Radius.lg} />)}
    </View>
    {/* Risk cards */}
    <View style={styles.pillRow}>
      {[1,2,3].map(i => <SkeletonBar key={i} width="31%" height={90} borderRadius={Radius.lg} />)}
    </View>
    {/* Chart */}
    <SkeletonBar width="100%" height={200} borderRadius={Radius.xl} />
  </View>
);

// ── Chat skeleton ─────────────────────────────────────────────────────────────
export const ChatSkeleton: React.FC = () => (
  <View style={styles.chatBody}>
    <SkeletonBar width="70%" height={64} borderRadius={16} style={{ alignSelf: 'flex-start', marginBottom: Spacing.md }} />
    <SkeletonBar width="55%" height={48} borderRadius={16} style={{ alignSelf: 'flex-end', marginBottom: Spacing.md }} />
    <SkeletonBar width="80%" height={72} borderRadius={16} style={{ alignSelf: 'flex-start' }} />
  </View>
);

const styles = StyleSheet.create({
  medicineCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.base, marginBottom: Spacing.md,
  },
  medicineLeft: {},
  medicineBody: { flex: 1 },
  dashBody: { padding: Spacing.base, gap: Spacing.md },
  pillRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  chatBody: { padding: Spacing.base, marginTop: Spacing.xl },
});
