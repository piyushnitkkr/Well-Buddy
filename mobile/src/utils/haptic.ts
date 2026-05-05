import * as Haptics from 'expo-haptics';

/**
 * Haptic feedback utility — wraps expo-haptics with safe try/catch
 * (haptics may not be available on simulators/Expo Go web)
 */

export const haptic = {
  /** Light tap — for toggles, selections, chip taps */
  light: () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
  },

  /** Medium impact — for button presses, confirms */
  medium: () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
  },

  /** Heavy impact — for deletions, destructive actions */
  heavy: () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {}
  },

  /** Success notification — for completed actions */
  success: () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
  },

  /** Warning notification — for alerts */
  warning: () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch {}
  },

  /** Error notification — for failed actions */
  error: () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch {}
  },
};
