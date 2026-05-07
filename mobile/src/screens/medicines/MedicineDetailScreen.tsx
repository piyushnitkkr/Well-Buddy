import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MedicineStackParamList } from '../../navigation/MedicineNavigator';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { getMedicineById, markMedicineTaken, deleteMedicine, Medicine } from '../../services/medicineService';
import { timeFromNow, toShortDate, calculateNextReminder } from '../../utils/dateHelpers';
import Button from '../../components/common/Button';

type Props = {
  navigation: NativeStackNavigationProp<MedicineStackParamList, 'MedicineDetail'>;
  route: RouteProp<MedicineStackParamList, 'MedicineDetail'>;
};

const FORM_ICONS: Record<string, string> = {
  tablet: '💊', capsule: '💉', syrup: '🧴',
  injection: '💉', drops: '💧', other: '🏥',
};

const STATUS_COLORS: Record<string, string> = {
  taken: Colors.success,
  skipped: Colors.warning,
  missed: Colors.danger,
};

const MedicineDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { medicineId } = route.params;
  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadMedicine();
  }, []);

  const loadMedicine = async () => {
    try {
      const data = await getMedicineById(medicineId);
      setMedicine(data);
    } catch (err: any) {
      Alert.alert('Error', 'Could not load medicine details.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleMark = async (status: 'taken' | 'skipped') => {
    if (!medicine) return;
    setActionLoading(true);
    try {
      const nextReminderAt = calculateNextReminder(medicine.times, medicine.frequency).toISOString();
      await markMedicineTaken(medicine._id, status, nextReminderAt);
      Alert.alert('Done!', `Marked as ${status}.`);
      loadMedicine(); // Refresh
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Remove Medicine',
      `Remove "${medicine?.name}" from your list? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMedicine(medicineId);
              navigation.goBack();
            } catch (err: any) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!medicine) return null;

  const adherenceColor =
    medicine.adherenceRate == null ? Colors.textMuted
    : medicine.adherenceRate >= 80 ? Colors.success
    : medicine.adherenceRate >= 50 ? Colors.warning
    : Colors.danger;

  const nextReminderText = medicine.nextReminderAt
    ? timeFromNow(medicine.nextReminderAt)
    : '—';

  const recentLogs = [...medicine.adherenceLog]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={Colors.gradientHero} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerRow}>
          <Text style={styles.icon}>{FORM_ICONS[medicine.form] || '💊'}</Text>
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{medicine.name}</Text>
            {medicine.dosage ? (
              <Text style={styles.dosage}>{medicine.dosage}</Text>
            ) : null}
          </View>
          <TouchableOpacity 
            style={styles.editBtn} 
            onPress={() => navigation.navigate('AddMedicine', { editMedicine: medicine })}
          >
            <Text style={styles.editBtnText}>✏️ Edit</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: adherenceColor }]}>
              {medicine.adherenceRate != null ? `${medicine.adherenceRate}%` : '—'}
            </Text>
            <Text style={styles.statLabel}>Adherence</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{nextReminderText}</Text>
            <Text style={styles.statLabel}>Next Dose</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{medicine.adherenceLog.length}</Text>
            <Text style={styles.statLabel}>Total Logs</Text>
          </View>
        </View>

        {/* Details Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.card}>
            {[
              { label: 'Form', value: medicine.form.charAt(0).toUpperCase() + medicine.form.slice(1) },
              { label: 'Frequency', value: medicine.frequency.replace(/_/g, ' ') },
              { label: 'Reminder Times', value: medicine.times.join(', ') },
              { label: 'Started', value: toShortDate(medicine.startDate) },
              ...(medicine.endDate ? [{ label: 'Ends', value: toShortDate(medicine.endDate) }] : []),
              ...(medicine.notes ? [{ label: 'Notes', value: medicine.notes }] : []),
            ].map((item) => (
              <View key={item.label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{item.label}</Text>
                <Text style={styles.detailValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Log Today's Dose</Text>
          <View style={styles.actionRow}>
            <Button
              title="✅ Mark Taken"
              onPress={() => handleMark('taken')}
              loading={actionLoading}
              variant="primary"
              style={{ flex: 1 }}
              size="md"
            />
            <Button
              title="⏭ Skip"
              onPress={() => handleMark('skipped')}
              loading={actionLoading}
              variant="secondary"
              style={{ flex: 1 }}
              size="md"
            />
          </View>
        </View>

        {/* Adherence Log */}
        {recentLogs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent History</Text>
            <View style={styles.card}>
              {recentLogs.map((log, idx) => (
                <View key={idx} style={styles.logRow}>
                  <View style={[styles.logDot, { backgroundColor: STATUS_COLORS[log.status] }]} />
                  <Text style={styles.logDate}>{toShortDate(log.date)}</Text>
                  <Text style={[styles.logStatus, { color: STATUS_COLORS[log.status] }]}>
                    {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Remove */}
        <View style={[styles.section, { marginBottom: Spacing['3xl'] }]}>
          <Button
            title="🗑 Remove Medicine"
            onPress={handleDelete}
            variant="danger"
            size="md"
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  loadingContainer: { flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  header: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  backBtn: { marginBottom: Spacing.md },
  backText: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.primaryLight },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  icon: { fontSize: 40 },
  headerInfo: { flex: 1 },
  name: { fontFamily: FontFamily.bold, fontSize: FontSize.xl, color: Colors.textPrimary },
  dosage: { fontFamily: FontFamily.regular, fontSize: FontSize.base, color: Colors.textSecondary },
  editBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: Spacing.sm, paddingVertical: 6, borderRadius: Radius.full },
  editBtnText: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.primaryLight },
  scroll: { padding: Spacing.base },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  statBox: {
    flex: 1, backgroundColor: Colors.bgCard, borderRadius: Radius.lg,
    padding: Spacing.md, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  statValue: { fontFamily: FontFamily.bold, fontSize: FontSize.lg, color: Colors.textPrimary },
  statLabel: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  section: { marginBottom: Spacing.xl },
  sectionTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textPrimary, marginBottom: Spacing.sm },
  card: { backgroundColor: Colors.bgCard, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  detailLabel: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.textSecondary },
  detailValue: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textPrimary, flex: 1, textAlign: 'right', marginLeft: Spacing.md },
  actionRow: { flexDirection: 'row', gap: Spacing.sm },
  logRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  logDot: { width: 8, height: 8, borderRadius: 4 },
  logDate: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1 },
  logStatus: { fontFamily: FontFamily.semiBold, fontSize: FontSize.sm },
});

export default MedicineDetailScreen;
