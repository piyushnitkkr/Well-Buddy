import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../navigation/MainNavigator';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius, Shadow } from '../../theme/spacing';
import useAuth from '../../hooks/useAuth';
import { getGreeting } from '../../utils/dateHelpers';
import { useHealthData } from '../../hooks/useHealthData';
import { useGoogleFit } from '../../hooks/useGoogleFit';
import useMedicines from '../../hooks/useMedicines';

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
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const [menuVisible, setMenuVisible] = useState(false);

  // Stats Data
  const { todayRecord, refresh: refreshHealth } = useHealthData();
  const { fitData, refresh: refreshFit } = useGoogleFit();
  const { medicines, refetch: refreshMeds } = useMedicines();

  useFocusEffect(
    React.useCallback(() => {
      refreshHealth();
      refreshFit();
      refreshMeds();
    }, [refreshHealth, refreshFit, refreshMeds])
  );

  const stepsCount = fitData?.steps || todayRecord?.steps || 0;
  const moodScore = todayRecord?.moodScore || 0;
  const waterLiters = todayRecord?.waterIntakeLiters || 0;
  
  // Calculate meds adherence for today (simplified)
  const totalMeds = medicines.length;
  const takenMeds = medicines.filter(m => {
    const todayLog = m.adherenceLog?.find(l => {
      const logDate = new Date(l.date).toDateString();
      const todayDate = new Date().toDateString();
      return logDate === todayDate && l.status === 'taken';
    });
    return !!todayLog;
  }).length;
  const medsStat = totalMeds > 0 ? `${takenMeds}/${totalMeds}` : '--';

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
            <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.avatarBtn}>
              <Text style={styles.avatarText}>
                {(backendUser?.name?.[0] || 'U').toUpperCase()}
              </Text>
            </TouchableOpacity>

            <Modal
              visible={menuVisible}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setMenuVisible(false)}
            >
              <TouchableOpacity 
                style={styles.modalOverlay} 
                activeOpacity={1} 
                onPress={() => setMenuVisible(false)}
              >
                <View style={styles.dropdownMenu}>
                  <Text style={styles.dropdownTitle}>{backendUser?.email || 'User'}</Text>
                  <View style={styles.dropdownDivider} />
                  <TouchableOpacity 
                    style={styles.dropdownItem} 
                    onPress={() => {
                      setMenuVisible(false);
                      navigation.navigate('Profile');
                    }}
                  >
                    <Text style={[styles.dropdownItemText, { color: Colors.textPrimary }]}>👤 Edit Profile</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.dropdownItem} 
                    onPress={() => {
                      setMenuVisible(false);
                      logout();
                    }}
                  >
                    <Text style={[styles.dropdownItemText, { color: Colors.danger }]}>🚪 Sign Out</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Modal>
          </View>

          {/* Daily stats bar */}
          <View style={styles.statsRow}>
            <StatBadge value={stepsCount > 0 ? (stepsCount / 1000).toFixed(1) + 'k' : '--'} label="Steps" color={Colors.accentLight} />
            <StatBadge value={moodScore > 0 ? moodScore.toString() : '--'} label="Mood" color={Colors.moodHappy} />
            <StatBadge value={medsStat} label="Meds" color={Colors.primaryLight} />
            <StatBadge value={waterLiters > 0 ? waterLiters.toFixed(1) + 'L' : '--'} label="Water" color="#38bdf8" />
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
              onPress={() => navigation.navigate('Medicines')}
            />
            <QuickCard
              emoji="🧠"
              title="Chat"
              subtitle="Talk to your AI buddy"
              gradient={['#0f766e', '#0891b2']}
              onPress={() => navigation.navigate('Chat')}
            />
            <QuickCard
              emoji="📷"
              title="Scan Rx"
              subtitle="Scan a prescription"
              gradient={['#7c3aed', '#c026d3']}
              onPress={() => navigation.navigate('Scanner')}
            />
            <QuickCard
              emoji="📊"
              title="Health"
              subtitle="View your stats"
              gradient={['#0c4a6e', '#1e3a5f']}
              onPress={() => navigation.navigate('Health')}
            />
          </View>
        </View>

        {/* ── Daily Tip ────────────────────────────────────────── */}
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
  tipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
    fontStyle: 'italic'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 60,
    right: 20,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    minWidth: 150,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  dropdownTitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    padding: Spacing.sm,
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  dropdownItem: {
    padding: Spacing.sm,
  },
  dropdownItemText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
  },
});

export default HomeScreen;
