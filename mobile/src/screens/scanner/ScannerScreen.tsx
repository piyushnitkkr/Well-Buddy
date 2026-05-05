import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import {
  Camera,
  CameraType,
  getCameraPermissionsAsync,
  requestCameraPermissionsAsync,
} from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScannerStackParamList } from '../../navigation/types';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { parsePrescriptionText } from '../../utils/prescriptionParser';
import { saveOcrRecord } from '../../services/ocrService';

type Props = { navigation: NativeStackNavigationProp<ScannerStackParamList, 'Scanner'> };

const ScannerScreen: React.FC<Props> = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanning, setScanning] = useState(false);
  const cameraRef = useRef<Camera>(null);

  // Check/request permission on mount
  React.useEffect(() => {
    (async () => {
      const { status } = await getCameraPermissionsAsync();
      if (status === 'granted') {
        setHasPermission(true);
      } else {
        const { status: newStatus } = await requestCameraPermissionsAsync();
        setHasPermission(newStatus === 'granted');
      }
    })();
  }, []);

  const requestPermission = async () => {
    const { status } = await requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  // ── Capture photo and OCR ─────────────────────────────────────────────────
  const handleCapture = async () => {
    if (!cameraRef.current) return;
    setScanning(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (!photo?.uri) throw new Error('Failed to capture image.');
      await processImage(photo.uri, 'camera');
    } catch (err: any) {
      Alert.alert('Scan Failed', err.message || 'Could not scan. Try again.');
    } finally {
      setScanning(false);
    }
  };

  // ── Gallery picker ────────────────────────────────────────────────────────
  const handleGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
      allowsEditing: true,
    });
    if (result.canceled || !result.assets[0]?.uri) return;

    setScanning(true);
    try {
      await processImage(result.assets[0].uri, 'gallery');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not process image.');
    } finally {
      setScanning(false);
    }
  };

  // ── ML Kit OCR + parse + navigate ─────────────────────────────────────────
  const processImage = async (uri: string, source: 'camera' | 'gallery') => {
    const result = await TextRecognition.recognize(uri);

    if (!result.text || result.text.trim().length < 10) {
      Alert.alert(
        'No Text Found',
        'Make sure the prescription is clear and well-lit.',
        [{ text: 'Try Again' }]
      );
      return;
    }

    const parsed = parsePrescriptionText(result.text);
    const confidence = Math.min(100, Math.round(((result.blocks?.length || 1) / 5) * 100));

    // Save to history (non-blocking)
    saveOcrRecord({ rawText: result.text, parsedMedicines: parsed, source, confidence }).catch(() => {});

    if (parsed.length === 0) {
      Alert.alert('No Medicines Found', 'Text was found but no medicine names detected. Try a clearer image.');
      return;
    }

    navigation.navigate('ScanConfirm', { rawText: result.text, parsedMedicines: parsed, source });
  };

  // ── Permission not determined yet ─────────────────────────────────────────
  if (hasPermission === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  // ── Permission denied ─────────────────────────────────────────────────────
  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.permTitle}>📷 Camera Access Needed</Text>
        <Text style={styles.permSub}>
          WellBuddy needs camera access to scan your prescription.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.galleryFallback} onPress={handleGallery}>
          <Text style={styles.galleryFallbackText}>Or pick from gallery →</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Camera */}
      <Camera ref={cameraRef} style={StyleSheet.absoluteFillObject} type={CameraType.back} />

      {/* Overlay */}
      <View style={styles.overlay}>
        {/* Header */}
        <LinearGradient colors={['rgba(0,0,0,0.85)', 'transparent']} style={styles.topGradient}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Scan Prescription</Text>
          <Text style={styles.headerSub}>Point at the prescription and tap capture</Text>
        </LinearGradient>

        {/* Viewfinder */}
        <View style={styles.viewfinderWrapper}>
          <View style={styles.viewfinder}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <Text style={styles.viewfinderHint}>
            {scanning ? '🔍 Extracting text...' : 'Align prescription within frame'}
          </Text>
        </View>

        {/* Controls */}
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.9)']} style={styles.bottomGradient}>
          {scanning ? (
            <View style={styles.scanningRow}>
              <ActivityIndicator color={Colors.primaryLight} size="large" />
              <Text style={styles.scanningText}>Reading prescription...</Text>
            </View>
          ) : (
            <View style={styles.controls}>
              <TouchableOpacity style={styles.sideBtn} onPress={handleGallery}>
                <Text style={styles.sideBtnIcon}>🖼</Text>
                <Text style={styles.sideBtnLabel}>Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.captureBtn} onPress={handleCapture}>
                <View style={styles.captureBtnInner} />
              </TouchableOpacity>

              <View style={styles.sideBtn}>
                <Text style={styles.sideBtnIcon}>💡</Text>
                <Text style={styles.sideBtnLabel}>Tip</Text>
              </View>
            </View>
          )}
        </LinearGradient>
      </View>
    </View>
  );
};

const CORNER_SIZE = 24;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1, backgroundColor: Colors.bg,
    alignItems: 'center', justifyContent: 'center', padding: Spacing['2xl'],
  },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topGradient: { paddingTop: 52, paddingBottom: Spacing.xl, paddingHorizontal: Spacing.base },
  backBtn: { marginBottom: Spacing.sm },
  backText: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.white },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: FontSize.xl, color: Colors.white },
  headerSub: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  viewfinderWrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing['2xl'] },
  viewfinder: { width: '100%', aspectRatio: 0.75, position: 'relative' },
  corner: { position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE, borderColor: Colors.primaryLight, borderWidth: 3 },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 8 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 8 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 8 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 8 },
  viewfinderHint: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginTop: Spacing.lg },
  bottomGradient: { paddingBottom: 40, paddingTop: Spacing.xl },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: Spacing.xl },
  sideBtn: { alignItems: 'center', gap: 4 },
  sideBtnIcon: { fontSize: 24 },
  sideBtnLabel: { fontFamily: FontFamily.medium, fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)' },
  captureBtn: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: Colors.white, alignItems: 'center', justifyContent: 'center' },
  captureBtnInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: Colors.white },
  scanningRow: { alignItems: 'center', gap: Spacing.md, paddingBottom: Spacing.lg },
  scanningText: { fontFamily: FontFamily.medium, fontSize: FontSize.base, color: Colors.white },
  permTitle: { fontFamily: FontFamily.bold, fontSize: FontSize.xl, color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.md },
  permSub: { fontFamily: FontFamily.regular, fontSize: FontSize.base, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xl },
  permBtn: { backgroundColor: Colors.primary, paddingVertical: 14, paddingHorizontal: Spacing['2xl'], borderRadius: Radius.lg, marginBottom: Spacing.md },
  permBtnText: { fontFamily: FontFamily.semiBold, fontSize: FontSize.base, color: Colors.white },
  galleryFallback: { paddingVertical: Spacing.md },
  galleryFallbackText: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.primaryLight },
});

export default ScannerScreen;
