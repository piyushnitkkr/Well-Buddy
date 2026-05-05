import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { Medicine } from '../../services/medicineService';
import ReminderBadge from './ReminderBadge';

const FORM_ICONS: Record<string, string> = {
  tablet: '💊', capsule: '💉', syrup: '🧴',
  injection: '💉', drops: '💧', other: '🏥',
};

const FREQ_LABELS: Record<string, string> = {
  once_daily: '1×/day', twice_daily: '2×/day',
  thrice_daily: '3×/day', weekly: 'Weekly', as_needed: 'As needed',
};

interface MedicineCardProps {
  medicine: Medicine;
  onTaken: () => void;
  onSkipped: () => void;
  onPress: () => void;
}


const MedicineCard: React.FC<MedicineCardProps> = ({
  medicine,
  onTaken,
  onSkipped,
  onPress,
}) => {
  const nextTime = medicine.nextReminderAt
    ? new Date(medicine.nextReminderAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  const isDueSoon = medicine.nextReminderAt
    ? new Date(medicine.nextReminderAt).getTime() - Date.now() <= 30 * 60 * 1000
    : false;

  const adherenceColor =
    medicine.adherenceRate == null ? Colors.textMuted
    : medicine.adherenceRate >= 80 ? Colors.success
    : medicine.adherenceRate >= 50 ? Colors.warning
    : Colors.danger;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.card}>
      {/* Glow border for due-soon */}
      {isDueSoon && <View style={styles.dueBorder} />}

      <View style={styles.row}>
        {/* Icon */}
        <View style={[styles.iconBox, isDueSoon && styles.iconBoxActive]}>
          <Text style={styles.icon}>{FORM_ICONS[medicine.form] || '💊'}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{medicine.name}</Text>
          <Text style={styles.meta}>
            {medicine.dosage ? `${medicine.dosage} · ` : ''}
            {FREQ_LABELS[medicine.frequency] || medicine.frequency}
          </Text>
          <View style={styles.tagsRow}>
            {medicine.times.map((t) => (
              <ReminderBadge
                key={t}
                time={t}
                status={isDueSoon ? 'due' : 'upcoming'}
                size="sm"
              />
            ))}
          </View>
        </View>

        {/* Adherence */}
        {medicine.adherenceRate != null && (
          <View style={styles.adherenceBox}>
            <Text style={[styles.adherenceValue, { color: adherenceColor }]}>
              {medicine.adherenceRate}%
            </Text>
            <Text style={styles.adherenceLabel}>adherence</Text>
          </View>
        )}
      </View>

      {/* Action buttons — shown when due soon */}
      {isDueSoon && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={onTaken} style={[styles.actionBtn, styles.takenBtn]}>
            <Text style={styles.actionText}>✅ Taken</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onSkipped} style={[styles.actionBtn, styles.skippedBtn]}>
            <Text style={[styles.actionText, { color: Colors.textSecondary }]}>⏭ Skip</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  dueBorder: {
    height: 3,
    backgroundColor: Colors.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.md,
  },
  iconBox: {
    width: 48, height: 48, borderRadius: Radius.md,
    backgroundColor: Colors.bgCardElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  iconBoxActive: { backgroundColor: Colors.primarySurface },
  icon: { fontSize: 24 },
  info: { flex: 1 },
  name: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textPrimary },
  meta: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  adherenceBox: { alignItems: 'center' },
  adherenceValue: { fontFamily: FontFamily.bold, fontSize: FontSize.md },
  adherenceLabel: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textMuted },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1, paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  takenBtn: { backgroundColor: Colors.successSurface },
  skippedBtn: { backgroundColor: Colors.bgCard },
  actionText: { fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: Colors.success },
});

export default React.memo(MedicineCard);
