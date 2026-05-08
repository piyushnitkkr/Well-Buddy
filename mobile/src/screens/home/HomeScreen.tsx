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
  const lastRefresh = React.useRef(Date.now());

  // Stats Data
  const { todayRecord, refresh: refreshHealth } = useHealthData();
  const { fitData, refresh: refreshFit } = useGoogleFit();
  const { medicines, refetch: refreshMeds } = useMedicines();

  useFocusEffect(
    React.useCallback(() => {
      const now = Date.now();
      // Only refresh if data is older than 60 seconds to avoid lag
      if (now - lastRefresh.current > 60000) {
        refreshHealth();
        refreshFit();
        refreshMeds();
        lastRefresh.current = now;
      }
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
            <TouchableOpacity style={styles.avatarBtn} onPress={() => setMenuVisible(true)}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(backendUser?.name || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Daily stats bar */}
          <View style={styles.statsRow}>
            <StatBadge value={stepsCount > 0 ? (stepsCount / 1000).toFixed(1) + 'k' : '--'} label="Steps" color={Colors.accentLight} />
            <StatBadge value={moodScore > 0 ? moodScore.toString() : '--'} label="Mood" color={Colors.moodHappy} />
            <StatBadge value={medsStat} label="Meds" color={Colors.primaryLight} />
            <StatBadge value={waterLiters > 0 ? waterLiters.toFixed(1) + 'L' : '--'} label="Water" color="#38bdf8" />
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Quick Actions */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            <QuickCard
              emoji="💊"
              title="Add Med"
              subtitle="New reminder"
              gradient={['#6366f1', '#4f46e5']}
              onPress={() => navigation.navigate('Medicines')}
            />
            <QuickCard
              emoji="🤖"
              title="AI Chat"
              subtitle="Health buddy"
              gradient={['#10b981', '#059669']}
              onPress={() => navigation.navigate('Chat')}
            />
            <QuickCard
              emoji="📸"
              title="Scan"
              subtitle="Prescription"
              gradient={['#f59e0b', '#d97706']}
              onPress={() => navigation.navigate('Scanner')}
            />
            <QuickCard
              emoji="📊"
              title="Health"
              subtitle="Dashboard"
              gradient={['#8b5cf6', '#7c3aed']}
              onPress={() => navigation.navigate('Health')}
            />
          </View>

          {/* Insights Card */}
          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>🤖 AI Buddy Insights</Text>
            <Text style={styles.insightText}>
              {todayRecord?.predictions?.recommendations?.[0] || "Loading your health insights..."}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* ── User Menu Modal ─────────────────────────────────────── */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuContent}>
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('Profile');
              }}
            >
              <Text style={styles.menuEmoji}>👤</Text>
              <Text style={styles.menuText}>Edit Profile</Text>
            </TouchableOpacity>
            
            <View style={styles.menuDivider} />
            
            <TouchableOpacity 
              style={[styles.menuItem, { marginTop: 4 }]} 
              onPress={() => {
                setMenuVisible(false);
                logout();
              }}
            >
              <Text style={styles.menuEmoji}>🚪</Text>
              <Text style={[styles.menuText, { color: Colors.danger }]}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { paddingBottom: Spacing.xl },
  header: {
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.base,
    borderBottomLeftRadius: Radius['3xl'],
    borderBottomRightRadius: Radius['3xl'],
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  greeting: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    opacity: 0.9,
  },
  userName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
  },
  avatarBtn: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.bgCard,
  },
  avatarText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  statBadge: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: Colors.textSecondary,
  },
  content: {
    padding: Spacing.base,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  quickCard: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.md,
  },
  quickCardGradient: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'flex-end',
  },
  quickEmoji: {
    fontSize: 28,
    marginBottom: Spacing.xs,
  },
  quickTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  quickSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: Colors.white,
    opacity: 0.8,
  },
  insightCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginTop: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  insightTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: Colors.primaryLight,
    marginBottom: Spacing.sm,
  },
  insightText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    width: 200,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.sm,
    ...Shadow.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  menuEmoji: {
    fontSize: 18,
    marginRight: Spacing.md,
  },
  menuText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.sm,
  },
});

export default HomeScreen;
