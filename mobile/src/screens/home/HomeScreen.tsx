import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius, Shadow } from '../../theme/spacing';
import useAuth from '../../hooks/useAuth';
import { getGreeting } from '../../utils/dateHelpers';

const QuickCard = ({
  emoji,
  title,
  subtitle,
  gradient,
  onPress,
}: {
  emoji: string;
  title: string;
  subtitle: string;
  gradient: string[];
  onPress: () => void;
}) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.quickCard}>
    <LinearGradient colors={gradient} style={styles.quickCardGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <Text style={styles.quickEmoji}>{emoji}</Text>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickSubtitle}>{subtitle}</Text>
    </LinearGradient>
  </TouchableOpacity>
);

const StatBadge = ({ value, label, color }: { value: string; label: string; color: string }) => (
  <View style={[styles.statBadge, { borderColor: color + '40' }]}>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const HomeScreen = () => {
  const { backendUser, logout } = useAuth();
  const { text: greetingText, emoji: greetEmoji } = getGreeting();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Header ─────────────────────────────────────────────── */}
        <LinearGradient colors={Colors.gradientHero} style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{greetEmoji} {greetingText}</Text>
              <Text style={styles.userName}>{backendUser?.name || 'Friend'} 👋</Text>
            </View>
            <TouchableOpacity onPress={logout} style={styles.avatarBtn}>
              <Text style={styles.avatarText}>
                {(backendUser?.name?.[0] || 'U').toUpperCase()}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Daily stats bar */}
          <View style={styles.statsRow}>
            <StatBadge value="--" label="Steps" color={Colors.accentLight} />
            <StatBadge value="--" label="Mood" color={Colors.moodHappy} />
            <StatBadge value="--" label="Meds" color={Colors.primaryLight} />
            <StatBadge value="--" label="Water" color="#38bdf8" />
          </View>
        </LinearGradient>

        {/* ── Today's Summary ─────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.summaryCard}>
            <LinearGradient
              colors={['#1e293b', '#263144']}
              style={styles.summaryGradient}
            >
              <Text style={styles.summaryIcon}>📋</Text>
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>No data logged yet</Text>
                <Text style={styles.summarySubtitle}>
                  Log your health data to get personalized insights and AI predictions.
                </Text>
              </View>
            </LinearGradient>
          </View>
        </View>

        {/* ── Quick Actions ───────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            <QuickCard
              emoji="💊"
              title="Medicines"
              subtitle="Add & track your meds"
              gradient={['#4f46e5', '#7c3aed']}
              onPress={() => {}}
            />
            <QuickCard
              emoji="🧠"
              title="Chat"
              subtitle="Talk to your AI buddy"
              gradient={['#0f766e', '#0891b2']}
              onPress={() => {}}
            />
            <QuickCard
              emoji="📷"
              title="Scan Rx"
              subtitle="Scan a prescription"
              gradient={['#7c3aed', '#c026d3']}
              onPress={() => {}}
            />
            <QuickCard
              emoji="📊"
              title="Log Health"
              subtitle="Track sleep & mood"
              gradient={['#0c4a6e', '#1e3a5f']}
              onPress={() => {}}
            />
          </View>
        </View>

        {/* ── Health Tip ──────────────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 Daily Tip</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              "Drinking a glass of water first thing in the morning kick-starts your metabolism 
              and helps flush out toxins. Try it tomorrow! 💧"
            </Text>
          </View>
        </View>

        <View style={{ height: Spacing['2xl'] }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flexGrow: 1 },

  // Header
  header: { paddingTop: 56, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.xl },
  greeting: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary },
  userName: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.textPrimary, marginTop: 2 },
  avatarBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: FontFamily.bold, fontSize: FontSize.md, color: Colors.white },

  // Stats
  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statBadge: {
    flex: 1, alignItems: 'center', paddingVertical: Spacing.md,
    backgroundColor: Colors.bgCard, borderRadius: Radius.md, borderWidth: 1,
  },
  statValue: { fontFamily: FontFamily.bold, fontSize: FontSize.lg },
  statLabel: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },

  // Sections
  section: { paddingHorizontal: Spacing.base, marginTop: Spacing.xl },
  sectionTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.md, color: Colors.textPrimary, marginBottom: Spacing.md },

  // Summary card
  summaryCard: { borderRadius: Radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  summaryGradient: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },
  summaryIcon: { fontSize: 36 },
  summaryText: { flex: 1 },
  summaryTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textPrimary },
  summarySubtitle: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4, lineHeight: 20 },

  // Quick grid
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  quickCard: { width: '47.5%', borderRadius: Radius.lg, overflow: 'hidden', ...Shadow.md },
  quickCardGradient: { padding: Spacing.base, minHeight: 110, justifyContent: 'flex-end' },
  quickEmoji: { fontSize: 28, marginBottom: Spacing.sm },
  quickTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.white },
  quickSubtitle: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  // Tip
  tipCard: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.lg, padding: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border,
    borderLeftWidth: 3, borderLeftColor: Colors.accent,
  },
  tipText: { fontFamily: FontFamily.regular, fontSize: FontSize.base, color: Colors.textSecondary, lineHeight: 24, fontStyle: 'italic' },
});

export default HomeScreen;
