import React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, RefreshControl,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { useHealthData } from '../../hooks/useHealthData';
import { useGoogleFit } from '../../hooks/useGoogleFit';
import { HealthPredictions } from '../../services/healthService';
import GoogleFitWidget from '../../components/dashboard/GoogleFitWidget';

const { width: SCREEN_W } = Dimensions.get('window');
const CHART_W = SCREEN_W - Spacing.base * 2;

type Props = { navigation: NativeStackNavigationProp<any> };

// ── Risk Card ─────────────────────────────────────────────────────────────────
const RISK_CONFIG = {
  low:       { color: Colors.success, bg: Colors.successSurface, icon: '✅', label: 'Low' },
  medium:    { color: Colors.warning, bg: Colors.warningSurface, icon: '⚠️', label: 'Moderate' },
  high:      { color: Colors.danger,  bg: Colors.dangerSurface,  icon: '🔴', label: 'High' },
  sedentary: { color: Colors.warning, bg: Colors.warningSurface, icon: '🛋', label: 'Sedentary' },
  light:     { color: Colors.info,    bg: Colors.primarySurface, icon: '🚶', label: 'Light' },
  active:    { color: Colors.success, bg: Colors.successSurface, icon: '🏃', label: 'Active' },
  overactive:{ color: Colors.warning, bg: Colors.warningSurface, icon: '⚡', label: 'Overactive' },
};

const HYDRATION_CONFIG = {
  low:    { color: Colors.success, bg: Colors.successSurface, icon: '💧', label: 'Hydrated' },
  medium: { color: Colors.warning, bg: Colors.warningSurface, icon: '⚠️', label: 'Drink More' },
  high:   { color: Colors.danger,  bg: Colors.dangerSurface,  icon: '🔴', label: 'Dehydrated' },
};

const RiskCard = ({
  label, value, icon, configOverride,
}: { label: string; value?: string; icon: string; configOverride?: Record<string, any> }) => {
  const config = configOverride ?? RISK_CONFIG;
  const cfg = value ? (config as any)[value] : null;
  return (
    <View style={[styles.riskCard, cfg && { backgroundColor: cfg.bg, borderColor: cfg.color + '40' }]}>
      <Text style={styles.riskIcon}>{cfg?.icon || icon}</Text>
      <Text style={styles.riskLabel}>{label}</Text>
      <Text style={[styles.riskValue, cfg && { color: cfg.color }]}>
        {cfg?.label || '—'}
      </Text>
    </View>
  );
};

// ── Stat Pill ─────────────────────────────────────────────────────────────────
const StatPill = ({ emoji, label, value }: { emoji: string; label: string; value: string }) => (
  <View style={styles.statPill}>
    <Text style={styles.statEmoji}>{emoji}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const CHART_CONFIG = {
  backgroundColor: Colors.bgCard,
  backgroundGradientFrom: Colors.bgCard,
  backgroundGradientTo: Colors.bgCard,
  decimalPlaces: 1,
  color: (opacity = 1) => `rgba(99,102,241,${opacity})`,
  labelColor: () => Colors.textMuted,
  propsForDots: { r: '4', strokeWidth: '2', stroke: Colors.primary },
};

const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const {
    todayRecord, loading, error, refresh,
    chartLabels, sleepData, moodData, stepsData,
  } = useHealthData();

  const {
    isConnected: fitConnected, fitData,
    loading: fitLoading, connecting: fitConnecting,
    connect: connectFit, disconnect: disconnectFit, refresh: refreshFit,
    redirectUri: fitRedirectUri,
  } = useGoogleFit();

  // 🔑 Log the exact redirect URI so you can add it to Google Cloud Console
  if (__DEV__) {
    console.log('[GoogleFit] Redirect URI to add in Google Cloud Console:', fitRedirectUri);
  }

  const predictions: HealthPredictions = todayRecord?.predictions || {};
  const recs = predictions.recommendations || [];

  const hasToday = !!todayRecord;
  const hasWeeklyData = sleepData.length > 0 && sleepData.some((v) => v > 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={Colors.primary} />
        }
      >
        {/* Header */}
        <LinearGradient colors={Colors.gradientHero} style={styles.header}>
          <Text style={styles.headerTitle}>📊 Health Insights</Text>
          <Text style={styles.headerSub}>Your daily health overview</Text>
        </LinearGradient>

        <View style={styles.body}>
          {loading && !todayRecord ? (
            <ActivityIndicator color={Colors.primary} style={{ marginTop: 48 }} size="large" />
          ) : (
            <>
              {/* ── Google Fit Widget ── */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🏃 Fitness Sync</Text>
                <GoogleFitWidget
                  isConnected={fitConnected}
                  fitData={fitData}
                  loading={fitLoading}
                  connecting={fitConnecting}
                  onConnect={connectFit}
                  onDisconnect={disconnectFit}
                  onRefresh={refreshFit}
                  redirectUri={fitRedirectUri}
                />
              </View>

              {/* Today's Stats */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Today's Log</Text>
                {hasToday ? (
                  <View style={styles.statsGrid}>
                    <StatPill emoji="😴" label="Sleep" value={todayRecord?.sleepHours != null ? `${todayRecord.sleepHours}h` : '—'} />
                    <StatPill emoji="💧" label="Water" value={todayRecord?.waterIntakeLiters != null ? `${todayRecord.waterIntakeLiters}L` : '—'} />
                    <StatPill emoji="😊" label="Mood" value={todayRecord?.moodScore != null ? `${todayRecord.moodScore}/10` : '—'} />
                    <StatPill emoji="🚶" label="Steps" value={todayRecord?.steps != null ? `${(todayRecord.steps / 1000).toFixed(1)}k` : '—'} />
                  </View>
                ) : (
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyText}>No log for today yet.</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.logBtn}
                  onPress={() => navigation.navigate('HealthLog')}
                >
                  <Text style={styles.logBtnText}>
                    {hasToday ? '✏️ Update Today\'s Log' : '➕ Log Today\'s Health'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* ML Risk Cards */}
              {hasToday && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>AI Risk Assessment</Text>
                  <View style={styles.riskGrid}>
                    <RiskCard label="Stress" value={predictions.stressRisk} icon="🧠" />
                    <RiskCard label="Activity" value={predictions.activityRisk} icon="🏋️" />
                    <RiskCard label="Hydration" value={predictions.hydrationRisk} icon="💧" configOverride={HYDRATION_CONFIG} />
                  </View>
                </View>
              )}

              {/* Recommendations */}
              {recs.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>💡 Recommendations</Text>
                  <View style={styles.recsCard}>
                    {recs.map((rec, i) => (
                      <View key={i} style={styles.recRow}>
                        <View style={styles.recDot} />
                        <Text style={styles.recText}>{rec}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Weekly Charts */}
              {hasWeeklyData && (
                <>
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>😴 Sleep Trend (hrs)</Text>
                    <View style={styles.chartCard}>
                      <LineChart
                        data={{ labels: chartLabels, datasets: [{ data: sleepData.length ? sleepData : [0] }] }}
                        width={CHART_W - Spacing.base * 2}
                        height={160}
                        chartConfig={{ ...CHART_CONFIG, color: (op = 1) => `rgba(99,102,241,${op})` }}
                        bezier
                        style={styles.chart}
                        withShadow={false}
                        withInnerLines={false}
                      />
                    </View>
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>😊 Mood Trend (1–10)</Text>
                    <View style={styles.chartCard}>
                      <LineChart
                        data={{ labels: chartLabels, datasets: [{ data: moodData.length ? moodData : [0] }] }}
                        width={CHART_W - Spacing.base * 2}
                        height={160}
                        chartConfig={{ ...CHART_CONFIG, color: (op = 1) => `rgba(20,184,166,${op})` }}
                        bezier
                        style={styles.chart}
                        withShadow={false}
                        withInnerLines={false}
                      />
                    </View>
                  </View>

                  <View style={[styles.section, { marginBottom: Spacing['3xl'] }]}>
                    <Text style={styles.sectionTitle}>🚶 Steps Trend (×1000)</Text>
                    <View style={styles.chartCard}>
                      <LineChart
                        data={{ labels: chartLabels, datasets: [{ data: stepsData.length ? stepsData : [0] }] }}
                        width={CHART_W - Spacing.base * 2}
                        height={160}
                        chartConfig={{ ...CHART_CONFIG, color: (op = 1) => `rgba(251,191,36,${op})` }}
                        bezier
                        style={styles.chart}
                        withShadow={false}
                        withInnerLines={false}
                      />
                    </View>
                  </View>
                </>
              )}

              {!hasWeeklyData && !loading && (
                <View style={[styles.emptyCard, { marginHorizontal: Spacing.base, marginBottom: Spacing['3xl'] }]}>
                  <Text style={styles.emptyEmoji}>📈</Text>
                  <Text style={styles.emptyText}>
                    Log your health data for at least 2 days to see trend charts.
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { paddingTop: 56, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.textPrimary },
  headerSub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  body: { flex: 1 },
  section: { paddingHorizontal: Spacing.base, marginBottom: Spacing.xl },
  sectionTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textPrimary, marginBottom: Spacing.md },

  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  statPill: {
    flex: 1, minWidth: '45%', backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, alignItems: 'center', gap: 4,
  },
  statEmoji: { fontSize: 24 },
  statValue: { fontFamily: FontFamily.bold, fontSize: FontSize.lg, color: Colors.textPrimary },
  statLabel: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textMuted },

  // Log button
  logBtn: {
    backgroundColor: Colors.primarySurface, borderRadius: Radius.lg,
    paddingVertical: 14, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.primary + '60',
  },
  logBtnText: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.primaryLight },

  // Risk
  riskGrid: { flexDirection: 'row', gap: Spacing.sm },
  riskCard: {
    flex: 1, backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, alignItems: 'center', gap: 4,
  },
  riskIcon: { fontSize: 22 },
  riskLabel: { fontFamily: FontFamily.medium, fontSize: FontSize.xs, color: Colors.textMuted },
  riskValue: { fontFamily: FontFamily.bold, fontSize: FontSize.sm, color: Colors.textPrimary },

  // Recommendations
  recsCard: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.base, gap: Spacing.md,
  },
  recRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  recDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary, marginTop: 6 },
  recText: { flex: 1, fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },

  // Charts
  chartCard: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', padding: Spacing.md,
  },
  chart: { borderRadius: Radius.lg },

  // Empty
  emptyCard: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md,
  },
  emptyEmoji: { fontSize: 36 },
  emptyText: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center' },
});

export default DashboardScreen;
