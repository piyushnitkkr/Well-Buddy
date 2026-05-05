// WellBuddy Design System — Colors
export const Colors = {
  // Primary brand palette (indigo/violet)
  primary: '#6366f1',
  primaryLight: '#818cf8',
  primaryDark: '#4f46e5',
  primarySurface: '#1e1b4b',

  // Accent (teal for health)
  accent: '#14b8a6',
  accentLight: '#2dd4bf',
  accentDark: '#0f766e',

  // Semantic colors
  success: '#22c55e',
  successSurface: '#052e16',
  warning: '#f59e0b',
  warningSurface: '#1c1008',
  danger: '#ef4444',
  dangerSurface: '#1f0a0a',
  info: '#3b82f6',

  // Mood colors
  moodHappy: '#fbbf24',
  moodNeutral: '#94a3b8',
  moodSad: '#60a5fa',
  moodAngry: '#f87171',
  moodAnxious: '#c084fc',

  // Dark theme backgrounds
  bg: '#0f172a',
  bgCard: '#1e293b',
  bgCardElevated: '#263144',
  bgInput: '#1e293b',
  bgModal: '#1e293b',

  // Text
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#475569',
  textInverse: '#0f172a',
  textLink: '#818cf8',

  // Borders
  border: '#334155',
  borderLight: '#1e293b',
  borderFocus: '#6366f1',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#4f46e5', '#7c3aed'],
  gradientAccent: ['#0f766e', '#0891b2'],
  gradientCard: ['#1e293b', '#263144'],
  gradientHero: ['#0f172a', '#1e1b4b'],

  // Whites / Transparencies
  white: '#ffffff',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.6)',
  cardOverlay: 'rgba(15,23,42,0.8)',
};

export type ColorKey = keyof typeof Colors;
