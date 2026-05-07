import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { Colors } from '../../theme/colors';
import { Typography, FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import Button from '../../components/common/Button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ASYNC_KEYS } from '../../utils/constants';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '💊',
    title: 'Never Miss a Dose',
    subtitle: 'Smart reminders delivered at the right time. Your medicine schedule, always on track.',
    gradient: ['#1e1b4b', '#312e81'],
    accent: Colors.primaryLight,
  },
  {
    id: '2',
    emoji: '🧠',
    title: 'Your Mental Wellness Ally',
    subtitle: 'An empathetic AI that listens, understands your mood, and offers compassionate support — 24/7.',
    gradient: ['#0c1a2e', '#134e4a'],
    accent: Colors.accentLight,
  },
  {
    id: '3',
    emoji: '📷',
    title: 'Scan Any Prescription',
    subtitle: 'Point your camera at a prescription and we\'ll extract the medicines automatically. No typing needed.',
    gradient: ['#1a0a2e', '#4a044e'],
    accent: '#c084fc',
  },
  {
    id: '4',
    emoji: '📊',
    title: 'Know Your Health Score',
    subtitle: 'AI-powered risk insights for stress, hydration, and activity. Personalized just for you.',
    gradient: ['#0f2027', '#1e3a5f'],
    accent: '#38bdf8',
  },
];

type OnboardingProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Onboarding'>;
};

const OnboardingScreen: React.FC<OnboardingProps> = ({ navigation }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      const nextIdx = activeIndex + 1;
      setActiveIndex(nextIdx);
      flatRef.current?.scrollToIndex({ index: nextIdx, animated: true });
    } else {
      handleGetStarted();
    }
  };

  const handleGetStarted = async () => {
    await AsyncStorage.setItem(ASYNC_KEYS.ONBOARDED, 'true');
    navigation.replace('Login');
  };

  const isLast = activeIndex === SLIDES.length - 1;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIndex(idx);
        }}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => (
          <LinearGradient
            colors={item.gradient}
            style={styles.slide}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.emojiContainer}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <View style={[styles.emojiGlow, { backgroundColor: item.accent + '30' }]} />
            </View>
            <Text style={[styles.title, { color: item.accent }]}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </LinearGradient>
        )}
      />

      {/* Dots */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex && styles.dotActive,
                i === activeIndex && { backgroundColor: SLIDES[i].accent },
              ]}
            />
          ))}
        </View>

        <View style={styles.btnRow}>
          {!isLast && (
            <TouchableOpacity onPress={handleGetStarted} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          )}
          <View style={[styles.nextBtnWrapper, isLast && { flex: 1 }]}>
            <Button
              title={isLast ? '🚀  Get Started' : 'Next →'}
              onPress={handleNext}
              size="md"
            />
          </View>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
          <Text style={styles.loginText}>
            Already have an account? <Text style={styles.loginHighlight}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  slide: {
    width,
    height: height * 0.72,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emojiContainer: { position: 'relative', marginBottom: 32 },
  emoji: { fontSize: 88, textAlign: 'center' },
  emojiGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    top: -16,
    left: -16,
    zIndex: -1,
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: FontSize['2xl'],
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
    gap: Spacing.base,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: { width: 24, borderRadius: 4 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.base },
  skipBtn: { paddingVertical: 14, paddingHorizontal: Spacing.base },
  skipText: { fontFamily: FontFamily.medium, color: Colors.textMuted, fontSize: FontSize.base },
  nextBtnWrapper: { flex: 1 },
  loginLink: { alignItems: 'center' },
  loginText: { fontFamily: FontFamily.regular, color: Colors.textMuted, fontSize: FontSize.sm },
  loginHighlight: { fontFamily: FontFamily.semiBold, color: Colors.primaryLight },
});

export default OnboardingScreen;
