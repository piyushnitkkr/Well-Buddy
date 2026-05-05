import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { FitnessData } from '../../services/googleFitService';

interface GoogleFitWidgetProps {
  isConnected: boolean;
  fitData: FitnessData | null;
  loading: boolean;
  connecting: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onRefresh: () => void;
  redirectUri?: string; // expose for setup instructions
}

interface MetricProps {
  emoji: string;
  label: string;
  value: string;
  sub?: string;
  color: string;
}

const Metric = ({ emoji, label, value, sub, color }: MetricProps) => (
  <View style={styles.metric}>
    <Text style={styles.metricEmoji}>{emoji}</Text>
    <Text style={[styles.metricValue, { color }]}>{value}</Text>
    <Text style={styles.metricLabel}>{label}</Text>
    {sub ? <Text style={styles.metricSub}>{sub}</Text> : null}
  </View>
);

const GoogleFitWidget: React.FC<GoogleFitWidgetProps> = ({
  isConnected, fitData, loading, connecting, onConnect, onDisconnect, onRefresh,
}) => {
  // ── Not connected ─────────────────────────────────────────────────────────
  if (!isConnected) {
    return (
      <View style={styles.connectCard}>
        <LinearGradient
          colors={['#0f9d58', '#34a853']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.connectGradient}
        >
          <View style={styles.connectRow}>
            <Text style={styles.connectIcon}>🏃</Text>
            <View style={styles.connectText}>
              <Text style={styles.connectTitle}>Connect Google Fit</Text>
              <Text style={styles.connectSub}>
                Auto-sync steps, calories & heart rate
              </Text>
            </View>
            <TouchableOpacity
              style={styles.connectBtn}
              onPress={onConnect}
              disabled={connecting}
            >
              {connecting ? (
                <ActivityIndicator color="#0f9d58" size="small" />
              ) : (
                <Text style={styles.connectBtnText}>Connect</Text>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    );
  }

  // ── Connected ─────────────────────────────────────────────────────────────
  return (
    <View style={styles.fitCard}>
      {/* Header */}
      <View style={styles.fitHeader}>
        <View style={styles.fitTitle}>
          <View style={styles.connectedDot} />
          <Text style={styles.fitTitleText}>Google Fit · Today</Text>
        </View>
        <View style={styles.fitActions}>
          <TouchableOpacity onPress={onRefresh} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>{loading ? '⏳' : '🔄'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onDisconnect} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>🔌</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && !fitData ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={Colors.primary} />
          <Text style={styles.loadingText}>Syncing fitness data...</Text>
        </View>
      ) : fitData ? (
        <View style={styles.metricsGrid}>
          <Metric
            emoji="👟" label="Steps"
            value={fitData.steps >= 1000
              ? `${(fitData.steps / 1000).toFixed(1)}k`
              : fitData.steps.toString()}
            sub={fitData.steps >= 10000 ? '🎯 Goal reached!' : `${Math.round((fitData.steps / 10000) * 100)}% of 10k`}
            color={fitData.steps >= 10000 ? Colors.success : Colors.primaryLight}
          />
          <Metric
            emoji="🔥" label="Calories"
            value={`${fitData.caloriesBurned}`}
            sub="kcal burned"
            color={Colors.warning}
          />
          <Metric
            emoji="⏱" label="Active"
            value={`${fitData.activeMinutes}`}
            sub="minutes"
            color={Colors.accent}
          />
          {fitData.heartRate ? (
            <Metric
              emoji="❤️" label="Heart Rate"
              value={`${fitData.heartRate}`}
              sub="bpm avg"
              color={Colors.danger}
            />
          ) : fitData.distance != null ? (
            <Metric
              emoji="📍" label="Distance"
              value={`${fitData.distance}`}
              sub="km"
              color={Colors.info}
            />
          ) : null}
        </View>
      ) : (
        <TouchableOpacity style={styles.noDataRow} onPress={onRefresh}>
          <Text style={styles.noDataText}>Tap to sync today's fitness data 🔄</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Connect banner
  connectCard: { marginBottom: Spacing.xl, borderRadius: Radius.xl, overflow: 'hidden' },
  connectGradient: { padding: Spacing.base },
  connectRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  connectIcon: { fontSize: 32 },
  connectText: { flex: 1 },
  connectTitle: { fontFamily: FontFamily.bold, fontSize: FontSize.base, color: Colors.white },
  connectSub: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  connectBtn: {
    backgroundColor: Colors.white, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.lg,
  },
  connectBtnText: { fontFamily: FontFamily.bold, fontSize: FontSize.sm, color: '#0f9d58' },

  // Connected card
  fitCard: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.base, marginBottom: Spacing.xl,
  },
  fitHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  fitTitle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  connectedDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0f9d58' },
  fitTitleText: { fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: Colors.textPrimary },
  fitActions: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { padding: Spacing.xs },
  actionIcon: { fontSize: 18 },

  // Metrics
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  metric: {
    flex: 1, minWidth: '44%', backgroundColor: Colors.bgCardElevated,
    borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center', gap: 2,
    borderWidth: 1, borderColor: Colors.border,
  },
  metricEmoji: { fontSize: 22, marginBottom: 2 },
  metricValue: { fontFamily: FontFamily.bold, fontSize: FontSize.xl },
  metricLabel: { fontFamily: FontFamily.medium, fontSize: FontSize.xs, color: Colors.textMuted },
  metricSub: { fontFamily: FontFamily.regular, fontSize: 9, color: Colors.textMuted, textAlign: 'center' },

  // Loading / No data
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
  loadingText: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textMuted },
  noDataRow: { paddingVertical: Spacing.lg, alignItems: 'center' },
  noDataText: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.textMuted },
});

export default GoogleFitWidget;
