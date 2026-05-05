import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { registerWithEmail } from '../../services/authService';

type RegisterProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Register'>;
};

const RegisterScreen: React.FC<RegisterProps> = ({ navigation }) => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    age: '', gender: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (field: string) => (val: string) =>
    setForm((prev) => ({ ...prev, [field]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await registerWithEmail(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password,
        {
          age: form.age ? parseInt(form.age) : undefined,
          gender: form.gender || undefined,
        }
      );
      // AuthContext picks up the new user automatically
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Could not create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const GENDERS = [
    { label: '👨 Male', value: 'male' },
    { label: '👩 Female', value: 'female' },
    { label: '🧑 Other', value: 'other' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />
      <LinearGradient colors={Colors.gradientHero} style={StyleSheet.absoluteFillObject} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>💙 WellBuddy</Text>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Start your personal health journey today</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Input
            label="Full Name"
            placeholder="John Doe"
            value={form.name}
            onChangeText={set('name')}
            error={errors.name}
            leftIcon="👤"
            autoCapitalize="words"
            returnKeyType="next"
          />
          <Input
            label="Email Address"
            placeholder="you@example.com"
            value={form.email}
            onChangeText={set('email')}
            error={errors.email}
            leftIcon="📧"
            keyboardType="email-address"
            autoCapitalize="none"
            returnKeyType="next"
          />
          <Input
            label="Password"
            placeholder="Min. 6 characters"
            value={form.password}
            onChangeText={set('password')}
            error={errors.password}
            leftIcon="🔒"
            isPassword
            returnKeyType="next"
          />
          <Input
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChangeText={set('confirmPassword')}
            error={errors.confirmPassword}
            leftIcon="🔐"
            isPassword
            returnKeyType="next"
          />

          {/* Optional fields */}
          <Text style={styles.sectionLabel}>Optional (helps personalize your experience)</Text>
          <Input
            label="Age"
            placeholder="e.g. 25"
            value={form.age}
            onChangeText={set('age')}
            leftIcon="🎂"
            keyboardType="numeric"
            returnKeyType="done"
          />

          {/* Gender selector */}
          <Text style={styles.genderLabel}>Gender</Text>
          <View style={styles.genderRow}>
            {GENDERS.map((g) => (
              <TouchableOpacity
                key={g.value}
                style={[
                  styles.genderBtn,
                  form.gender === g.value && styles.genderBtnActive,
                ]}
                onPress={() => set('gender')(g.value)}
              >
                <Text style={[
                  styles.genderText,
                  form.gender === g.value && styles.genderTextActive,
                ]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            size="lg"
            style={styles.registerBtn}
          />
        </View>

        {/* Footer */}
        <TouchableOpacity
          style={styles.footer}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.footerText}>
            Already have an account?{' '}
            <Text style={styles.footerLink}>Sign in →</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: {
    flexGrow: 1,
    padding: Spacing['2xl'],
    gap: Spacing.xl,
    paddingTop: Spacing['3xl'],
  },
  header: { alignItems: 'center', gap: Spacing.sm },
  logo: { fontFamily: FontFamily.display, fontSize: FontSize['2xl'], color: Colors.textPrimary },
  title: { fontFamily: FontFamily.bold, fontSize: FontSize['2xl'], color: Colors.textPrimary, marginTop: Spacing.md },
  subtitle: { fontFamily: FontFamily.regular, fontSize: FontSize.base, color: Colors.textSecondary, textAlign: 'center' },
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  genderLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  genderRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.base },
  genderBtn: {
    flex: 1, paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.bgInput,
  },
  genderBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  genderText: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.textMuted },
  genderTextActive: { color: Colors.primaryLight },
  registerBtn: { marginTop: Spacing.base },
  footer: { alignItems: 'center', paddingBottom: Spacing.xl },
  footerText: { fontFamily: FontFamily.regular, color: Colors.textMuted, fontSize: FontSize.sm },
  footerLink: { fontFamily: FontFamily.semiBold, color: Colors.primaryLight },
});

export default RegisterScreen;
