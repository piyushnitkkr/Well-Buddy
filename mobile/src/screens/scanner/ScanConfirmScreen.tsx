import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, Alert, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { ScannerStackParamList } from '../../navigation/types';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { ParsedMedicine } from '../../utils/prescriptionParser';
import { addMedicine } from '../../services/medicineService';
import Button from '../../components/common/Button';

type Props = {
  navigation: NativeStackNavigationProp<ScannerStackParamList, 'ScanConfirm'>;
  route: RouteProp<ScannerStackParamList, 'ScanConfirm'>;
};

const FREQ_TIMES: Record<string, string[]> = {
  once_daily:   ['08:00'],
  twice_daily:  ['08:00', '20:00'],
  thrice_daily: ['08:00', '14:00', '20:00'],
  weekly:       ['09:00'],
  as_needed:    ['08:00'],
};

const ScanConfirmScreen: React.FC<Props> = ({ navigation, route }) => {
  const { parsedMedicines, source } = route.params;

  // Track which medicines to save (all selected by default)
  const [selected, setSelected] = useState<Record<number, boolean>>(
    Object.fromEntries(parsedMedicines.map((_, i) => [i, true]))
  );
  const [saving, setSaving] = useState(false);
  const [savedCount, setSavedCount] = useState(0);

  const toggleSelect = (idx: number) => {
    setSelected((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const handleSaveAll = async () => {
    if (selectedCount === 0) {
      Alert.alert('Nothing Selected', 'Please select at least one medicine to save.');
      return;
    }
    setSaving(true);
    let count = 0;
    const errors: string[] = [];

    for (let i = 0; i < parsedMedicines.length; i++) {
      if (!selected[i]) continue;
      const med = parsedMedicines[i];
      try {
        const freqValue = med.frequencyValue || med.frequency || 'once_daily';
        await addMedicine({
          name: med.name,
          dosage: med.dosage,
          form: med.form as any,
          frequency: freqValue,
          times: FREQ_TIMES[freqValue] || ['08:00'],
          notes: med.notes || (med.duration ? `For ${med.duration}` : ''),
          fromOcr: true,
        });
        count++;
      } catch (err: any) {
        errors.push(`${med.name}: ${err.message}`);
      }
    }

    setSaving(false);
    setSavedCount(count);

    if (errors.length > 0) {
      Alert.alert(
        `Saved ${count} of ${selectedCount}`,
        `Some medicines could not be saved:\n${errors.join('\n')}`,
        [{ text: 'OK', onPress: () => navigation.navigate('Scanner') }]
      );
    } else {
      Alert.alert(
        '✅ All Saved!',
        `${count} medicine${count > 1 ? 's' : ''} added to your reminders.`,
        [{ text: 'Go to Medicines', onPress: () => navigation.navigate('Scanner') }]
      );
    }
  };

  const MedicineCard = ({ med, idx }: { med: ParsedMedicine; idx: number }) => (
    <View style={[styles.medCard, !selected[idx] && styles.medCardDisabled]}>
      <View style={styles.medCardHeader}>
        <View style={styles.medInfo}>
          <Text style={styles.medName}>{med.name}</Text>
          <View style={styles.medMeta}>
            {med.dosage ? (
              <View style={styles.tag}>
                <Text style={styles.tagText}>⚖️ {med.dosage}</Text>
              </View>
            ) : null}
            <View style={styles.tag}>
              <Text style={styles.tagText}>🔁 {med.frequency}</Text>
            </View>
            {med.duration ? (
              <View style={styles.tag}>
                <Text style={styles.tagText}>📅 {med.duration}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <Switch
          value={selected[idx]}
          onValueChange={() => toggleSelect(idx)}
          trackColor={{ false: Colors.border, true: Colors.primarySurface }}
          thumbColor={selected[idx] ? Colors.primary : Colors.textMuted}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={Colors.gradientHero} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Re-scan</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {parsedMedicines.length} Medicine{parsedMedicines.length > 1 ? 's' : ''} Found
        </Text>
        <Text style={styles.headerSub}>
          Review and select which to add as reminders
        </Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {parsedMedicines.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyTitle}>No medicines detected</Text>
            <Text style={styles.emptySub}>
              The OCR could not identify any medicines. Try scanning again with better lighting.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.infoRow}>
              <Text style={styles.infoText}>
                📷 Scanned from {source} · {selectedCount} of {parsedMedicines.length} selected
              </Text>
            </View>
            {parsedMedicines.map((med, idx) => (
              <MedicineCard key={idx} med={med} idx={idx} />
            ))}
          </>
        )}
      </ScrollView>

      {parsedMedicines.length > 0 && (
        <View style={styles.footer}>
          <Button
            title={`💾  Save ${selectedCount} Medicine${selectedCount !== 1 ? 's' : ''}`}
            onPress={handleSaveAll}
            loading={saving}
            size="lg"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  backBtn: { marginBottom: Spacing.sm },
  backText: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.primaryLight },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.textPrimary },
  headerSub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  scroll: { padding: Spacing.base, paddingBottom: 100 },

  infoRow: { marginBottom: Spacing.md },
  infoText: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textMuted },

  medCard: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border,
    marginBottom: Spacing.md, padding: Spacing.base,
  },
  medCardDisabled: { opacity: 0.45 },
  medCardHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  medInfo: { flex: 1 },
  medName: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.textPrimary, marginBottom: 6 },
  medMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    paddingHorizontal: 8, paddingVertical: 3,
    backgroundColor: Colors.primarySurface,
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border,
  },
  tagText: { fontFamily: FontFamily.medium, fontSize: FontSize.xs, color: Colors.primaryLight },

  empty: { alignItems: 'center', paddingTop: Spacing['4xl'], gap: Spacing.md },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.lg, color: Colors.textPrimary },
  emptySub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },

  footer: { padding: Spacing.base, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.bg },
});

export default ScanConfirmScreen;
