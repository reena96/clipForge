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
  // Primary Colors
  primary: '#007AFF',
  primaryHover: '#0051D5',
  primaryLight: '#E5F2FF',

  // Neutral Colors
  background: '#FFFFFF',
  surface: '#F5F5F7',
  surfaceElevated: '#FFFFFF',
  border: '#D1D1D6',

  // Text Colors
  textPrimary: '#000000',
  textSecondary: '#6E6E73',
  textTertiary: '#AEAEB2',
  textInverse: '#FFFFFF',

  // Semantic Colors
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  info: '#5AC8FA',

  // Timeline-Specific
  playhead: '#FF3B30',
  clipSelected: '#007AFF',
  clipHover: '#E5F2FF',
  trackBackground: '#F5F5F7',
  timelineGrid: '#E5E5EA',
  waveform: '#007AFF',

  // Video Player
  playerControls: 'rgba(0, 0, 0, 0.7)',
  progressBar: '#007AFF',
  progressBuffer: '#D1D1D6',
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
