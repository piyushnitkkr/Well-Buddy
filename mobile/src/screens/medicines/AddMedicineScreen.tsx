import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MedicineStackParamList } from '../../navigation/MedicineNavigator';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import useMedicines from '../../hooks/useMedicines';
import { calculateNextReminder } from '../../utils/dateHelpers';

type Props = { 
  navigation: NativeStackNavigationProp<MedicineStackParamList, 'AddMedicine'>;
  route: RouteProp<MedicineStackParamList, 'AddMedicine'>;
};

const FREQUENCIES = [
  { label: '1× Daily', value: 'once_daily', times: ['08:00'] },
  { label: '2× Daily', value: 'twice_daily', times: ['08:00', '20:00'] },
  { label: '3× Daily', value: 'thrice_daily', times: ['08:00', '14:00', '20:00'] },
  { label: 'Weekly', value: 'weekly', times: ['09:00'] },
  { label: 'As Needed', value: 'as_needed', times: ['08:00'] },
];

const FORMS = [
  { label: '💊 Tablet', value: 'tablet' },
  { label: '💉 Capsule', value: 'capsule' },
  { label: '🧴 Syrup', value: 'syrup' },
  { label: '💧 Drops', value: 'drops' },
  { label: '🏥 Other', value: 'other' },
];

const AddMedicineScreen: React.FC<Props> = ({ navigation, route }) => {
  const { add, update } = useMedicines();
  const editMed = route.params?.editMedicine;
  const prefill = route.params?.prefill;

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: editMed?.name || prefill?.name || '',
    dosage: editMed?.dosage || prefill?.dosage || '',
    form: editMed?.form || prefill?.form || 'tablet',
    frequency: editMed?.frequency || prefill?.frequencyValue || 'once_daily',
    notes: editMed?.notes || '',
  });
  const [times, setTimes] = useState(editMed?.times || ['08:00']);
  const [showPicker, setShowPicker] = useState(false);
  const [editingTimeIndex, setEditingTimeIndex] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (field: string) => (val: string) =>
    setForm((p) => ({ ...p, [field]: val }));

  const setFrequency = (freq: string) => {
    const found = FREQUENCIES.find((f) => f.value === freq);
    setForm((p) => ({ ...p, frequency: freq }));
    if (found) setTimes(found.times);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Medicine name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        dosage: form.dosage.trim(),
        form: form.form,
        frequency: form.frequency,
        times,
        notes: form.notes.trim(),
        nextReminderAt: calculateNextReminder(times, form.frequency).toISOString(),
      };
      
      if (editMed) {
        await update(editMed._id, payload);
        Alert.alert('✅ Updated!', `${form.name} has been updated.`, [
          { text: 'Done', onPress: () => navigation.goBack() },
        ]);
      } else {
        await add(payload);
        Alert.alert('✅ Added!', `${form.name} has been added to your reminders.`, [
          { text: 'Done', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not save medicine.');
    } finally {
      setLoading(false);
    }
  };

  const Pill = ({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) => (
    <TouchableOpacity
      style={[styles.pill, active && styles.pillActive]}
      onPress={onPress}
    >
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const openPicker = (index: number) => {
    setEditingTimeIndex(index);
    setShowPicker(true);
  };

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    
    if (event.type === 'set' && selectedDate) {
      const hours = selectedDate.getHours().toString().padStart(2, '0');
      const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
      const timeStr = `${hours}:${minutes}`;
      
      const newTimes = [...times];
      newTimes[editingTimeIndex] = timeStr;
      setTimes(newTimes);
    } else if (Platform.OS === 'ios') {
      // For iOS, we might keep it open if we want inline, 
      // but usually we set it on change too.
      if (selectedDate) {
        const hours = selectedDate.getHours().toString().padStart(2, '0');
        const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
        const timeStr = `${hours}:${minutes}`;
        const newTimes = [...times];
        newTimes[editingTimeIndex] = timeStr;
        setTimes(newTimes);
      }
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
        <Text style={styles.headerTitle}>{editMed ? 'Edit Medicine' : 'Add Medicine'}</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Input
            label="Medicine Name *"
            placeholder="e.g. Paracetamol"
            value={form.name}
            onChangeText={set('name')}
            error={errors.name}
            leftIcon="💊"
            autoCapitalize="words"
          />
          <Input
            label="Dosage"
            placeholder="e.g. 500mg"
            value={form.dosage}
            onChangeText={set('dosage')}
            leftIcon="⚖️"
          />

          {/* Form selector */}
          <Text style={styles.sectionLabel}>Medicine Form</Text>
          <View style={styles.pillRow}>
            {FORMS.map((f) => (
              <Pill
                key={f.value}
                label={f.label}
                active={form.form === f.value}
                onPress={() => set('form')(f.value)}
              />
            ))}
          </View>

          {/* Frequency selector */}
          <Text style={styles.sectionLabel}>How often?</Text>
          <View style={styles.pillRow}>
            {FREQUENCIES.map((f) => (
              <Pill
                key={f.value}
                label={f.label}
                active={form.frequency === f.value}
                onPress={() => setFrequency(f.value)}
              />
            ))}
          </View>

          {/* Reminder times */}
          <Text style={styles.sectionLabel}>Reminder Times (Tap to change)</Text>
          <View style={styles.timesRow}>
            {times.map((t, i) => (
              <TouchableOpacity key={i} style={styles.timeBadge} onPress={() => openPicker(i)}>
                <Text style={styles.timeText}>⏰ {t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {showPicker && (
            <DateTimePicker
              value={(() => {
                const [h, m] = times[editingTimeIndex].split(':');
                const d = new Date();
                d.setHours(parseInt(h, 10));
                d.setMinutes(parseInt(m, 10));
                return d;
              })()}
              mode="time"
              display="default"
              onChange={handleTimeChange}
            />
          )}

          <Input
            label="Notes (optional)"
            placeholder="e.g. Take after food"
            value={form.notes}
            onChangeText={set('notes')}
            leftIcon="📝"
            multiline
            numberOfLines={2}
          />
        </View>

        <Button
          title="💾  Save Medicine"
          onPress={handleSave}
          loading={loading}
          size="lg"
          style={{ marginTop: Spacing.base }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { paddingTop: 56, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  backBtn: { marginBottom: Spacing.sm },
  backText: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.primaryLight },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.textPrimary },
  scroll: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },
  card: {
    backgroundColor: Colors.bgCard, borderRadius: Radius.xl,
    padding: Spacing.xl, borderWidth: 1, borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontFamily: FontFamily.medium, fontSize: FontSize.sm,
    color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: Spacing.md,
  },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  pill: {
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderRadius: Radius.full, borderWidth: 1.5,
    borderColor: Colors.border, backgroundColor: Colors.bgInput,
  },
  pillActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  pillText: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.textMuted },
  pillTextActive: { color: Colors.primaryLight },
  timesRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  timeBadge: {
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    backgroundColor: Colors.primarySurface,
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border,
  },
  timeText: { fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: Colors.primaryLight },
});

export default AddMedicineScreen;
