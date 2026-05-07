import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MedicineStackParamList } from '../../navigation/MedicineNavigator';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import useMedicines from '../../hooks/useMedicines';
import MedicineCard from '../../components/medicines/MedicineCard';
import { MedicineCardSkeleton } from '../../components/common/Skeleton';
import Button from '../../components/common/Button';
import { haptic } from '../../utils/haptic';
import { calculateNextReminder } from '../../utils/dateHelpers';

type Props = { navigation: NativeStackNavigationProp<MedicineStackParamList, 'MedicineList'> };

const MedicineListScreen: React.FC<Props> = ({ navigation }) => {
  const { medicines, loading, refreshing, upcomingMedicines, onRefresh, markTaken, remove } = useMedicines();

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Remove Medicine',
      `Remove "${name}" from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => remove(id) },
      ]
    );
  };

  if (loading) return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <LinearGradient colors={Colors.gradientHero} style={styles.header}>
        <Text style={styles.headerTitle}>💊 My Medicines</Text>
      </LinearGradient>
      <View style={{ padding: Spacing.base }}>
        {[1,2,3,4].map(i => <MedicineCardSkeleton key={i} />)}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={Colors.gradientHero} style={styles.header}>
        <Text style={styles.headerTitle}>💊 My Medicines</Text>
        <Text style={styles.headerSub}>
          {medicines.length} active · {upcomingMedicines.length} due soon
        </Text>
      </LinearGradient>

      <FlatList
        data={medicines}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>💊</Text>
            <Text style={styles.emptyTitle}>No medicines yet</Text>
            <Text style={styles.emptySub}>Add your first medicine to start getting reminders</Text>
            <Button
              title="Add Medicine"
              onPress={() => navigation.navigate('AddMedicine')}
              size="md"
              style={{ marginTop: Spacing.lg, width: 200 }}
            />
          </View>
        }
        renderItem={({ item }) => (
          <MedicineCard
            medicine={item}
            onTaken={() => { 
              haptic.success(); 
              const next = calculateNextReminder(item.times, item.frequency).toISOString();
              markTaken(item._id, 'taken', next); 
            }}
            onSkipped={() => { 
              haptic.medium(); 
              const next = calculateNextReminder(item.times, item.frequency).toISOString();
              markTaken(item._id, 'skipped', next); 
            }}
            onPress={() => { haptic.light(); navigation.navigate('MedicineDetail', { medicineId: item._id }); }}
          />
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddMedicine')}
        activeOpacity={0.85}
      >
        <LinearGradient colors={Colors.gradientPrimary} style={styles.fabGradient}>
          <Text style={styles.fabIcon}>＋</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { paddingTop: 56, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.textPrimary },
  headerSub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4 },
  list: { padding: Spacing.base, paddingBottom: 100 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: Spacing['4xl'], gap: Spacing.md },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontFamily: FontFamily.semiBold, fontSize: FontSize.lg, color: Colors.textPrimary },
  emptySub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', paddingHorizontal: 32 },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    width: 60, height: 60, borderRadius: 30, overflow: 'hidden',
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  fabGradient: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  fabIcon: { fontSize: 28, color: Colors.white, fontWeight: '300' },
});

export default MedicineListScreen;
