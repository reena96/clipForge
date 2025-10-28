# Design System & Theming

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

ClipForge uses a **centralized design system** to ensure visual consistency across all components. All colors, spacing, typography, and UI patterns are defined in a single source of truth.

**Key Principle:** Never hardcode colors, spacing, or font sizes directly in components. Always reference the theme constants.

---

## Theme Architecture

### File Structure

```
src/
├── styles/
│   ├── theme.css              # CSS custom properties (design tokens)
│   ├── global.css             # Global resets and base styles
│   └── utils.css              # Utility classes (optional)
├── constants/
│   └── theme.ts               # TypeScript theme constants (for JS usage)
└── components/
    └── [Component]/
        └── Component.module.css  # Component-specific styles using theme
```

---

## Design Tokens

### Colors

**Location:** `src/styles/theme.css`

```css
:root {
  /* Primary Colors */
  --color-primary: #007AFF;          /* Blue - primary actions */
  --color-primary-hover: #0051D5;    /* Darker blue - hover states */
  --color-primary-light: #E5F2FF;    /* Light blue - backgrounds */

  /* Neutral Colors */
  --color-background: #FFFFFF;        /* Main background */
  --color-surface: #F5F5F7;          /* Card/panel backgrounds */
  --color-surface-elevated: #FFFFFF;  /* Elevated surfaces (modals) */
  --color-border: #D1D1D6;           /* Borders and dividers */

  /* Text Colors */
  --color-text-primary: #000000;      /* Primary text */
  --color-text-secondary: #6E6E73;    /* Secondary text */
  --color-text-tertiary: #AEAEB2;     /* Disabled/placeholder text */
  --color-text-inverse: #FFFFFF;      /* Text on dark backgrounds */

  /* Semantic Colors */
  --color-success: #34C759;           /* Success states */
  --color-warning: #FF9500;           /* Warning states */
  --color-error: #FF3B30;             /* Error states */
  --color-info: #5AC8FA;              /* Info states */

  /* Overlays & Backdrops */
  --color-overlay-light: rgba(0, 0, 0, 0.3);   /* Light overlay (30% opacity) */
  --color-overlay-medium: rgba(0, 0, 0, 0.5);  /* Medium overlay (50% opacity) */
  --color-overlay-dark: rgba(0, 0, 0, 0.6);    /* Dark overlay (60% opacity) */
  --color-overlay-darker: rgba(0, 0, 0, 0.8);  /* Darker overlay (80% opacity) */

  /* Timeline-Specific Colors */
  --color-playhead: #FF3B30;          /* Red playhead indicator */
  --color-clip-selected: #007AFF;     /* Selected clip border */
  --color-clip-hover: #E5F2FF;        /* Clip hover background */
  --color-track-background: #F5F5F7;  /* Timeline track background */
  --color-timeline-grid: #E5E5EA;     /* Timeline grid lines */

  /* Video Player Colors */
  --color-player-controls: rgba(0, 0, 0, 0.7);  /* Player control bar */
  --color-progress-bar: #007AFF;                 /* Video progress */
  --color-progress-buffer: #D1D1D6;              /* Buffered indicator */
}
```

### Spacing

```css
:root {
  /* Base spacing unit: 4px */
  --spacing-xs: 4px;      /* Extra small (icon padding) */
  --spacing-sm: 8px;      /* Small (compact padding) */
  --spacing-md: 16px;     /* Medium (default padding) */
  --spacing-lg: 24px;     /* Large (section spacing) */
  --spacing-xl: 32px;     /* Extra large (major sections) */
  --spacing-2xl: 48px;    /* 2X large (page margins) */
  --spacing-3xl: 64px;    /* 3X large (hero sections) */

  /* Component-specific spacing */
  --spacing-timeline-track-height: 60px;
  --spacing-timeline-padding: 16px;
  --spacing-clip-padding: 8px;
  --spacing-toolbar-height: 48px;
}
```

### Typography

```css
:root {
  /* Font Families */
  --font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI',
                       Roboto, 'Helvetica Neue', Arial, sans-serif;
  --font-family-mono: 'SF Mono', Monaco, 'Courier New', monospace;

  /* Font Sizes */
  --font-size-xs: 11px;     /* Captions, timestamps */
  --font-size-sm: 13px;     /* Small text, labels */
  --font-size-base: 15px;   /* Body text */
  --font-size-md: 17px;     /* Subheadings */
  --font-size-lg: 20px;     /* Headings */
  --font-size-xl: 24px;     /* Large headings */
  --font-size-2xl: 32px;    /* Hero text */

  /* Font Weights */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Line Heights */
  --line-height-tight: 1.2;    /* Headings */
  --line-height-normal: 1.5;   /* Body text */
  --line-height-relaxed: 1.75; /* Long-form content */
}
```

### Borders & Radius

```css
:root {
  /* Border Widths */
  --border-width-thin: 1px;
  --border-width-medium: 2px;
  --border-width-thick: 3px;

  /* Border Radius */
  --radius-sm: 4px;      /* Small elements (buttons, inputs) */
  --radius-md: 8px;      /* Medium elements (cards) */
  --radius-lg: 12px;     /* Large elements (modals) */
  --radius-full: 9999px; /* Circular (avatars, pills) */

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
  --shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.15);
}
```

### Z-Index Scale

```css
:root {
  /* Z-Index Layers (prevent z-index chaos) */
  --z-index-base: 1;           /* Default layer */
  --z-index-dropdown: 100;     /* Dropdowns */
  --z-index-sticky: 200;       /* Sticky headers */
  --z-index-modal-backdrop: 300; /* Modal backdrops */
  --z-index-modal: 400;        /* Modals */
  --z-index-popover: 500;      /* Popovers, tooltips */
  --z-index-toast: 600;        /* Toast notifications */
}
```

### Transitions

```css
:root {
  /* Durations */
  --transition-fast: 150ms;
  --transition-base: 250ms;
  --transition-slow: 350ms;

  /* Easing Functions */
  --easing-default: cubic-bezier(0.4, 0, 0.2, 1);
  --easing-in: cubic-bezier(0.4, 0, 1, 1);
  --easing-out: cubic-bezier(0, 0, 0.2, 1);
  --easing-in-out: cubic-bezier(0.4, 0, 0.2, 1);
}
```

---

## TypeScript Theme Constants

**Location:** `src/constants/theme.ts`

For use in JavaScript/TypeScript logic (canvas rendering, calculations):

```typescript
/**
 * ClipForge Design Tokens
 *
 * IMPORTANT: These values must match src/styles/theme.css
 * Use these constants when you need theme values in JavaScript
 * (e.g., canvas rendering, dynamic calculations)
 */

export const COLORS = {
  primary: '#007AFF',
  primaryHover: '#0051D5',
  primaryLight: '#E5F2FF',

  background: '#FFFFFF',
  surface: '#F5F5F7',
  border: '#D1D1D6',

  textPrimary: '#000000',
  textSecondary: '#6E6E73',
  textTertiary: '#AEAEB2',

  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',

  // Overlays
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  overlayMedium: 'rgba(0, 0, 0, 0.5)',
  overlayDark: 'rgba(0, 0, 0, 0.6)',
  overlayDarker: 'rgba(0, 0, 0, 0.8)',

  // Timeline-specific
  playhead: '#FF3B30',
  clipSelected: '#007AFF',
  clipHover: '#E5F2FF',
  trackBackground: '#F5F5F7',
  timelineGrid: '#E5E5EA',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,

  // Component-specific
  timelineTrackHeight: 60,
  timelinePadding: 16,
  clipPadding: 8,
  toolbarHeight: 48,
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
} as const;

export const BORDERS = {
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
```

---

## Usage Examples

### ✅ Correct Usage (CSS Modules)

**Component:** `src/components/Timeline/Timeline.module.css`

```css
.timeline {
  background-color: var(--color-surface);
  padding: var(--spacing-md);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-md);
}

.track {
  height: var(--spacing-timeline-track-height);
  background-color: var(--color-track-background);
  margin-bottom: var(--spacing-sm);
}

.playhead {
  width: 2px;
  background-color: var(--color-playhead);
  z-index: var(--z-index-sticky);
}

.clip {
  background-color: var(--color-primary-light);
  border: var(--border-width-medium) solid var(--color-clip-selected);
  border-radius: var(--radius-sm);
  padding: var(--spacing-clip-padding);
  transition: background-color var(--transition-base) var(--easing-default);
}

.clip:hover {
  background-color: var(--color-clip-hover);
}
```

### ✅ Correct Usage (TypeScript/Canvas)

**Component:** `src/components/Timeline/TimelineCanvas.tsx`

```typescript
import { COLORS, SPACING } from '@/constants/theme';

export function renderTimeline(ctx: CanvasRenderingContext2D) {
  // Background
  ctx.fillStyle = COLORS.trackBackground;
  ctx.fillRect(0, 0, width, SPACING.timelineTrackHeight);

  // Grid lines
  ctx.strokeStyle = COLORS.timelineGrid;
  ctx.lineWidth = 1;

  // Playhead
  ctx.fillStyle = COLORS.playhead;
  ctx.fillRect(playheadX, 0, 2, SPACING.timelineTrackHeight);

  // Selected clip
  ctx.strokeStyle = COLORS.clipSelected;
  ctx.lineWidth = 2;
  ctx.strokeRect(clipX, clipY, clipWidth, clipHeight);
}
```

### ❌ Incorrect Usage (Hardcoded Values)

```css
/* DON'T DO THIS */
.timeline {
  background-color: #F5F5F7;  /* ❌ Hardcoded color */
  padding: 16px;               /* ❌ Magic number */
  border: 1px solid #D1D1D6;  /* ❌ Hardcoded */
}

.playhead {
  background-color: red;       /* ❌ Not using theme */
  width: 2px;                  /* ❌ Magic number */
}
```

**Problems:**
- Can't change theme globally
- Inconsistent colors across app
- Hard to maintain
- No dark mode support (future)

### ✅ Correct Usage (Inline Styles - Avoid if Possible)

```typescript
// Only use inline styles when absolutely necessary (dynamic values)
<div
  style={{
    left: `${position}px`,  // ✅ Dynamic value
    backgroundColor: 'var(--color-primary)',  // ✅ Using CSS variable
    padding: 'var(--spacing-md)',             // ✅ Using CSS variable
  }}
/>
```

---

## Component Patterns

### Buttons

```css
/* src/components/Button/Button.module.css */

.button {
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-sm);
  border: none;
  cursor: pointer;
  transition: all var(--transition-fast) var(--easing-default);
}

.button-primary {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.button-primary:hover {
  background-color: var(--color-primary-hover);
}

.button-secondary {
  background-color: var(--color-surface);
  color: var(--color-text-primary);
  border: var(--border-width-thin) solid var(--color-border);
}

.button-danger {
  background-color: var(--color-error);
  color: var(--color-text-inverse);
}
```

### Cards/Panels

```css
/* src/components/Card/Card.module.css */

.card {
  background-color: var(--color-surface-elevated);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-sm);
}

.card-header {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-md);
}

.card-body {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
  line-height: var(--line-height-normal);
}
```

### Input Fields

```css
/* src/components/Input/Input.module.css */

.input {
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  padding: var(--spacing-sm) var(--spacing-md);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
  background-color: var(--color-background);
  color: var(--color-text-primary);
  transition: border-color var(--transition-fast) var(--easing-default);
}

.input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}

.input::placeholder {
  color: var(--color-text-tertiary);
}

.input-error {
  border-color: var(--color-error);
}
```

---

## Standards & Best Practices

### 1. **Never Hardcode Theme Values** ❌

```css
/* ❌ Bad */
.component {
  color: #007AFF;
  padding: 16px;
  border-radius: 8px;
}

/* ✅ Good */
.component {
  color: var(--color-primary);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
}
```

### 2. **Use Semantic Color Names** ✅

```css
/* ❌ Bad - Non-semantic */
.error {
  color: var(--color-red-500);
}

/* ✅ Good - Semantic */
.error {
  color: var(--color-error);
}
```

### 3. **Follow Spacing Scale** ✅

```css
/* ❌ Bad - Random values */
.container {
  padding: 12px 18px;
  margin-bottom: 22px;
}

/* ✅ Good - Using scale */
.container {
  padding: var(--spacing-sm) var(--spacing-md);
  margin-bottom: var(--spacing-lg);
}
```

### 4. **Consistent Z-Index** ✅

```css
/* ❌ Bad - Random z-index */
.modal {
  z-index: 9999;
}

/* ✅ Good - Using scale */
.modal {
  z-index: var(--z-index-modal);
}
```

### 5. **Use Transitions Consistently** ✅

```css
/* ❌ Bad - Inconsistent timing */
.button {
  transition: all 200ms ease;
}

/* ✅ Good - Using theme */
.button {
  transition: all var(--transition-fast) var(--easing-default);
}
```

---

## PR Task Integration

### Every PR Task Must Include:

```markdown
## 🎨 Theming & Styling Standards

**CRITICAL:** All new components must use the centralized design system.

### Before Writing CSS:

1. **Read:** `docs/prd/technical/design-system.md`
   - Section: Design Tokens (all color/spacing values)
   - Section: Component Patterns (for your component type)

2. **Import theme in CSS Modules:**
   ```css
   /* Component.module.css automatically has access to CSS variables */
   .component {
     background-color: var(--color-surface);
     padding: var(--spacing-md);
   }
   ```

3. **Import theme in TypeScript (for canvas/JS logic):**
   ```typescript
   import { COLORS, SPACING } from '@/constants/theme';
   ```

### Styling Checklist:

- [ ] ✅ NO hardcoded colors (use `var(--color-*)`)
- [ ] ✅ NO magic number spacing (use `var(--spacing-*)`)
- [ ] ✅ NO arbitrary border-radius (use `var(--radius-*)`)
- [ ] ✅ NO random z-index values (use `var(--z-index-*)`)
- [ ] ✅ NO hardcoded transitions (use `var(--transition-*)`)
- [ ] ✅ Font sizes from scale (use `var(--font-size-*)`)
- [ ] ✅ Semantic color names (e.g., `--color-error` not `--color-red`)

### Example - Adding a New Button:

```css
/* ✅ Correct */
.exportButton {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  transition: background-color var(--transition-fast) var(--easing-default);
}

.exportButton:hover {
  background-color: var(--color-primary-hover);
}
```

**If you need a new color/spacing value:**
1. Check if existing token works first
2. If truly needed, add to `src/styles/theme.css` AND `src/constants/theme.ts`
3. Document why it's needed in PR description
```

---

## Future: Dark Mode Support

Design tokens make dark mode trivial to add later:

```css
/* Future: src/styles/theme-dark.css */

[data-theme="dark"] {
  --color-background: #000000;
  --color-surface: #1C1C1E;
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #AEAEB2;
  --color-border: #38383A;
  /* ... all tokens redefined for dark */
}
```

All components automatically support dark mode without code changes!

---

## Resources

**Documentation:**
- [CSS Custom Properties (MDN)](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [CSS Modules with Vite](https://vitejs.dev/guide/features.html#css-modules)

**Design System Inspiration:**
- [Apple Human Interface Guidelines - Colors](https://developer.apple.com/design/human-interface-guidelines/color)
- [Tailwind CSS - Design Tokens](https://tailwindcss.com/docs/customizing-colors)
- [Material Design - Color System](https://m3.material.io/styles/color/system/overview)

---

**Last Updated:** October 27, 2025
**Maintainer:** ClipForge Team
**File References:**
- Implementation: `src/styles/theme.css`
- TypeScript Constants: `src/constants/theme.ts`
- Global Styles: `src/styles/global.css`
