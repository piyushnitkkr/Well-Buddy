import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { useHealthData } from '../../hooks/useHealthData';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

type Props = { navigation: NativeStackNavigationProp<any> };

interface FormState {
  sleepHours: string;
  waterIntakeLiters: string;
  moodScore: string;
  stressLevel: string;
  steps: string;
  activeMinutes: string;
}

// ── Slider-style rating (1–10 tappable dots) ─────────────────────────────────
const ScoreSelector = ({
  label, emoji, value, max = 10, onChange,
}: {
  label: string; emoji: string; value: number; max?: number; onChange: (v: number) => void;
}) => (
  <View style={styles.scoreBox}>
    <Text style={styles.scoreLabel}>{emoji} {label}</Text>
    <View style={styles.scoreRow}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <TouchableOpacity
          key={n}
          onPress={() => onChange(n)}
          style={[styles.scoreDot, value === n && styles.scoreDotActive]}
        >
          <Text style={[styles.scoreDotText, value === n && styles.scoreDotTextActive]}>
            {n}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

const HealthLogScreen: React.FC<Props> = ({ navigation }) => {
  const { todayRecord, logging, submitLog } = useHealthData();

  const [form, setForm] = useState<FormState>({
    sleepHours: todayRecord?.sleepHours?.toString() || '',
    waterIntakeLiters: todayRecord?.waterIntakeLiters?.toString() || '',
    moodScore: todayRecord?.moodScore?.toString() || '',
    stressLevel: todayRecord?.stressLevel?.toString() || '',
    steps: todayRecord?.steps?.toString() || '',
    activeMinutes: todayRecord?.activeMinutes?.toString() || '',
  });

  const [mood, setMood] = useState(todayRecord?.moodScore || 5);
  const [stress, setStress] = useState(todayRecord?.stressLevel || 5);

  const set = (field: keyof FormState) => (val: string) =>
    setForm((prev) => ({ ...prev, [field]: val }));

  const handleSubmit = async () => {
    const payload = {
      sleepHours: parseFloat(form.sleepHours) || undefined,
      waterIntakeLiters: parseFloat(form.waterIntakeLiters) || undefined,
      moodScore: mood,
      stressLevel: stress,
      steps: parseInt(form.steps) || undefined,
      activeMinutes: parseInt(form.activeMinutes) || undefined,
    };

    // Require at least one field
    if (!payload.sleepHours && !payload.waterIntakeLiters && !payload.steps) {
      Alert.alert('Add Some Data', 'Please fill in at least sleep, water, or steps.');
      return;
    }

    try {
      await submitLog(payload);
      Alert.alert('✅ Logged!', 'Your health data has been saved and analyzed by AI.', [
        { text: 'View Insights', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save log.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={Colors.gradientHero} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daily Health Log</Text>
        <Text style={styles.headerSub}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Sleep + Water */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💤 Sleep & Hydration</Text>
          <View style={styles.card}>
            <Input
              label="Sleep (hours)"
              placeholder="e.g. 7.5"
              value={form.sleepHours}
              onChangeText={set('sleepHours')}
              keyboardType="decimal-pad"
              leftIcon="😴"
            />
            <Input
              label="Water Intake (litres)"
              placeholder="e.g. 2.5"
              value={form.waterIntakeLiters}
              onChangeText={set('waterIntakeLiters')}
              keyboardType="decimal-pad"
              leftIcon="💧"
            />
          </View>
        </View>

        {/* Mood */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧠 Mental State</Text>
          <View style={styles.card}>
            <ScoreSelector label="Mood Score" emoji="😊" value={mood} onChange={setMood} />
            <ScoreSelector label="Stress Level" emoji="😤" value={stress} onChange={setStress} />
          </View>
        </View>

        {/* Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏃 Physical Activity</Text>
          <View style={styles.card}>
            <Input
              label="Steps"
              placeholder="e.g. 8000"
              value={form.steps}
              onChangeText={set('steps')}
              keyboardType="number-pad"
              leftIcon="👟"
            />
            <Input
              label="Active Minutes"
              placeholder="e.g. 30"
              value={form.activeMinutes}
              onChangeText={set('activeMinutes')}
              keyboardType="number-pad"
              leftIcon="⏱"
            />
          </View>
        </View>

        <View style={{ paddingHorizontal: Spacing.base, marginBottom: Spacing['3xl'] }}>
          <Button
            title={logging ? 'Analyzing with AI...' : '🧠 Save & Get AI Insights'}
            onPress={handleSubmit}
            loading={logging}
            size="lg"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  backBtn: { marginBottom: Spacing.sm },
  backText: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.primaryLight },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.textPrimary },
  headerSub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  scroll: { padding: Spacing.base },
  section: { marginBottom: Spacing.xl },
  sectionTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textPrimary, marginBottom: Spacing.md },
  card: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, padding: Spacing.base,
  },

  // Score selector
  scoreBox: { marginBottom: Spacing.base },
  scoreLabel: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  scoreRow: { flexDirection: 'row', gap: 6 },
  scoreDot: {
    flex: 1, height: 36, borderRadius: Radius.md,
    backgroundColor: Colors.bgCardElevated, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  scoreDotActive: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary },
  scoreDotText: { fontFamily: FontFamily.medium, fontSize: FontSize.xs, color: Colors.textMuted },
  scoreDotTextActive: { color: Colors.primaryLight },
});

export default HealthLogScreen;
