import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, Alert, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthContext } from '../../context/AuthContext';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import api from '../../services/api';

type Props = { navigation: NativeStackNavigationProp<any> };

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { firebaseUser, backendUser, refreshBackendUser } = useAuthContext();
  
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: backendUser?.name || firebaseUser?.displayName || '',
    age: '',
    height: '',
    weight: '',
    gender: 'Other',
  });

  useEffect(() => {
    // Fetch detailed profile from backend since AuthContext 'user' is Firebase user
    loadBackendProfile();
  }, []);

  const loadBackendProfile = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/auth/me');
      if (data.user) {
        setForm({
          name: data.user.name || backendUser?.name || firebaseUser?.displayName || '',
          age: data.user.age?.toString() || '',
          height: data.user.height?.toString() || '',
          weight: data.user.weight?.toString() || '',
          gender: data.user.gender ? data.user.gender.charAt(0).toUpperCase() + data.user.gender.slice(1) : 'Other',
        });
      }
    } catch (error) {
      console.warn('Could not load detailed profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (val: string) =>
    setForm((p) => ({ ...p, [field]: val }));

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/users/profile', {
        name: form.name.trim(),
        age: form.age ? parseInt(form.age) : undefined,
        height: form.height ? parseInt(form.height) : undefined,
        weight: form.weight ? parseInt(form.weight) : undefined,
        gender: form.gender.toLowerCase(),
      });
      await refreshBackendUser();
      Alert.alert('✅ Saved!', 'Your profile has been updated.', [
        { text: 'Done', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || err.message || 'Could not update profile.');
    } finally {
      setLoading(false);
    }
  };

  const GenderPill = ({ label }: { label: string }) => {
    const active = form.gender === label;
    return (
      <TouchableOpacity
        style={[styles.pill, active && styles.pillActive]}
        onPress={() => setForm(p => ({ ...p, gender: label }))}
      >
        <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
      </TouchableOpacity>
    );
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
        <Text style={styles.headerTitle}>Edit Profile</Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Input
              label="Full Name"
              placeholder="Your name"
              value={form.name}
              onChangeText={set('name')}
              leftIcon="👤"
              autoCapitalize="words"
            />
            
            <View style={styles.row}>
              <View style={styles.half}>
                <Input
                  label="Age"
                  placeholder="e.g. 28"
                  value={form.age}
                  onChangeText={set('age')}
                  keyboardType="number-pad"
                  leftIcon="🎂"
                />
              </View>
              <View style={styles.half}>
                <Input
                  label="Height (cm)"
                  placeholder="e.g. 175"
                  value={form.height}
                  onChangeText={set('height')}
                  keyboardType="number-pad"
                  leftIcon="📏"
                />
              </View>
            </View>

            <Input
              label="Weight (kg)"
              placeholder="e.g. 70"
              value={form.weight}
              onChangeText={set('weight')}
              keyboardType="number-pad"
              leftIcon="⚖️"
            />

            <Text style={styles.label}>Gender</Text>
            <View style={styles.pillsRow}>
              <GenderPill label="Male" />
              <GenderPill label="Female" />
              <GenderPill label="Other" />
            </View>
          </View>

          <Button
            title="Save Changes"
            onPress={handleSave}
            loading={loading}
            variant="primary"
            size="lg"
            style={styles.saveBtn}
          />
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  backBtn: { marginBottom: Spacing.md },
  backText: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.primaryLight },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.white },
  scroll: { padding: Spacing.base },
  card: { backgroundColor: Colors.bgCard, borderRadius: Radius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  row: { flexDirection: 'row', gap: Spacing.md },
  half: { flex: 1 },
  label: { fontFamily: FontFamily.semiBold, fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.md },
  pillsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  pill: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border },
  pillActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primaryLight },
  pillText: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.textSecondary },
  pillTextActive: { color: Colors.white, fontFamily: FontFamily.semiBold },
  saveBtn: { marginTop: Spacing.xl },
});

export default ProfileScreen;
