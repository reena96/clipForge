/**
 * ClipForge Design Tokens - TypeScript Constants
 *
 * IMPORTANT: These values must match src/styles/theme.css
 *
 * Use these constants when you need theme values in JavaScript/TypeScript:
 * - Canvas rendering (timeline, waveforms)
 * - Dynamic calculations
 * - Programmatic styling
 *
 * For CSS, always use CSS custom properties from theme.css instead.
 *
 * See: docs/prd/technical/design-system.md for usage guidelines
 */

export const COLORS = {
  // Primary Colors (Final Cut Pro inspired)
  primary: '#0A84FF',
  primaryHover: '#409CFF',
  primaryLight: '#1E3A5F',
  accent: '#5E5CE6',
  accentGreen: '#32D74B',

  // Neutral Colors (Dark theme)
  background: '#1C1C1E',
  surface: '#2C2C2E',
  surfaceElevated: '#3A3A3C',
  surfaceDark: '#000000',
  border: '#48484A',

  // Text Colors
  textPrimary: '#FFFFFF',
  textSecondary: '#EBEBF5',
  textTertiary: '#ABABAB',
  textInverse: '#000000',

  // Semantic Colors
  success: '#32D74B',
  warning: '#FF9F0A',
  error: '#FF453A',
  info: '#64D2FF',

  // Timeline-Specific
  playhead: '#FF453A',
  playheadShadow: 'rgba(255, 69, 58, 0.5)',
  clipVideo: '#5E5CE6',
  clipVideoLight: 'rgba(94, 92, 230, 0.9)',
  clipVideoDark: 'rgba(94, 92, 230, 0.7)',
  clipVideoHoverLight: 'rgba(94, 92, 230, 1)',
  clipVideoHoverDark: 'rgba(94, 92, 230, 0.85)',
  clipVideoGlow: 'rgba(94, 92, 230, 0.4)',
  clipAudio: '#32D74B',
  clipOverlay: '#FF9F0A',
  clipSelected: '#0A84FF',
  clipHover: 'rgba(10, 132, 255, 0.15)',
  clipPattern: 'rgba(0, 0, 0, 0.03)',
  trackBackground: '#2C2C2E',
  trackBorder: '#48484A',
  timelineGrid: '#3A3A3C',
  timelineRuler: '#1C1C1E',
  waveform: '#32D74B',

  // White overlays
  white: '#FFFFFF',
  white10: 'rgba(255, 255, 255, 0.1)',
  white15: 'rgba(255, 255, 255, 0.15)',
  white30: 'rgba(255, 255, 255, 0.3)',
  white80: 'rgba(255, 255, 255, 0.8)',

  // Black overlays
  black30: 'rgba(0, 0, 0, 0.3)',

  // Video Player
  playerControls: 'rgba(0, 0, 0, 0.7)',
  progressBar: '#0A84FF',
  progressBuffer: '#48484A',
} as const;

export const SPACING = {
  // Base spacing scale (px)
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,

  // Component-specific spacing
  timelineTrackHeight: 60,
  timelinePadding: 16,
  clipPadding: 8,
  toolbarHeight: 48,
  sidebarWidth: 280,
} as const;

export const TYPOGRAPHY = {
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 32,
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export const BORDERS = {
  widthThin: 1,
  widthMedium: 2,
  widthThick: 3,

  radiusSm: 4,
  radiusMd: 8,
  radiusLg: 12,
  radiusFull: 9999,
} as const;

export const Z_INDEX = {
  base: 1,
  dropdown: 100,
  sticky: 200,
  modalBackdrop: 300,
  modal: 400,
  popover: 500,
  toast: 600,
} as const;

export const TRANSITIONS = {
  durationFast: 150,
  durationBase: 250,
  durationSlow: 350,
} as const;

// Type exports for TypeScript autocomplete
export type Color = typeof COLORS[keyof typeof COLORS];
export type SpacingKey = keyof typeof SPACING;
export type Spacing = typeof SPACING[SpacingKey];
