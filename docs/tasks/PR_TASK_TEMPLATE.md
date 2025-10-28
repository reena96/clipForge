# PR #{NUMBER}: {FEATURE NAME} - Task Breakdown

**Estimated Time:** {X-Y} hours
**Dependencies:** {List of previous PRs}

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** {X} minutes (~{Y} tokens)

Read these sections in order:

### 1. Product Requirements
**File:** `docs/prd/features/{feature}.md`
- **Section {X}:** {Specific section name}
  - {Key point 1}
  - {Key point 2}
- **Section {Y}:** {Specific section name}
  - {Key requirement}

### 2. Architecture Diagrams
**File:** `docs/diagrams/features/{feature}.md`
- **Diagram #{X}:** {Diagram name}
  - Shows {what it shows}
  - Key insight: {insight}
- **Diagram #{Y}:** {Diagram name}
  - {What to learn from it}

### 3. Technical Architecture
**File:** `docs/prd/technical/architecture.md`
- **Section {X}:** {Specific section}
  - {Key architectural pattern}

### 4. Design System (Required for all UI work)
**File:** `docs/prd/technical/design-system.md`
- **Section: Design Tokens**
  - All color values in `--color-*`
  - All spacing values in `--spacing-*`
  - All typography in `--font-*`
- **Section: Component Patterns**
  - Pattern for {component type}

### 5. Code Patterns from Previous PRs
**Reference:** Code written in PR{X}
- **{Pattern name}:**
  ```typescript
  // Example code from previous PR
  ```
  **Reuse for:** {How to reuse}

---

## 🏗️ Key Architecture References

**{Key Concept} (from {Document} Section {X}):**
- {Key point 1}
- {Key point 2}

**{State Structure} (from Diagram #{X}):**
```typescript
// Code example showing structure
```

---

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
     border-radius: var(--radius-md);
   }
   ```

3. **Import theme in TypeScript (for canvas/JS logic):**
   ```typescript
   import { COLORS, SPACING } from '@/constants/theme';

   // Use in canvas rendering or calculations
   ctx.fillStyle = COLORS.primary;
   const height = SPACING.timelineTrackHeight;
   ```

### Styling Checklist:

- [ ] ✅ NO hardcoded colors (use `var(--color-*)`)
- [ ] ✅ NO magic number spacing (use `var(--spacing-*)`)
- [ ] ✅ NO arbitrary border-radius (use `var(--radius-*)`)
- [ ] ✅ NO random z-index values (use `var(--z-index-*)`)
- [ ] ✅ NO hardcoded transitions (use `var(--transition-*)`)
- [ ] ✅ Font sizes from scale (use `var(--font-size-*)`)
- [ ] ✅ Semantic color names (e.g., `--color-error` not `--color-red`)

### Example - Adding a New Component:

**File:** `src/components/{ComponentName}/{ComponentName}.module.css`

```css
/* ✅ Correct - Using design tokens */
.container {
  background-color: var(--color-surface);
  padding: var(--spacing-md);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-md);
}

.header {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
}

.button {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-sm);
  transition: background-color var(--transition-fast) var(--easing-default);
}

.button:hover {
  background-color: var(--color-primary-hover);
}
```

**❌ WRONG - Hardcoded values:**
```css
/* DO NOT DO THIS */
.container {
  background-color: #F5F5F7;  /* ❌ Hardcoded */
  padding: 16px;               /* ❌ Magic number */
  border: 1px solid #D1D1D6;  /* ❌ Hardcoded */
}
```

**If you need a new color/spacing value:**
1. Check if existing token works first
2. If truly needed, add to BOTH:
   - `src/styles/theme.css` (CSS variable)
   - `src/constants/theme.ts` (TypeScript constant)
3. Document why it's needed in PR description

---

## ✅ Task Breakdown

### **Task 1: {Task Name}**
**Time:** {X} hours
**Reference:** {Diagram/Document reference}

#### Subtask 1.1: {Subtask name}
- [ ] {Specific action}
- [ ] {Specific action}
- [ ] **Styling:** Use `var(--color-*)` for all colors
- [ ] **Styling:** Use `var(--spacing-*)` for all spacing

**Pattern from {Previous PR}:**
```typescript
// Code example showing pattern to reuse
```

---

## 🧪 Testing & Verification

### **Task {X}: Run Tests**
**Time:** {X} minutes

- [ ] Run component tests: `npm test -- {path}`
  - [ ] Verify: {X}/{X} tests passing
- [ ] Run all tests: `npm test`
  - [ ] **Expected Total:** {X}/{X} tests passing

### **Task {Y}: TypeScript Validation**
**Time:** {X} minutes

- [ ] Run TypeScript compiler: `npx tsc --noEmit`
- [ ] Verify: 0 errors

### **Task {Z}: Theme Validation**
**Time:** {X} minutes

- [ ] Verify NO hardcoded colors in new components
  - [ ] Run: `grep -r "#[0-9A-Fa-f]\{6\}" src/components/{NewComponents}`
  - [ ] **Expected:** No matches (all colors use CSS variables)
- [ ] Verify NO magic number spacing
  - [ ] Check all new CSS files use `var(--spacing-*)`
- [ ] Visual check: All new UI matches existing design language

### **Task {A}: Manual Testing**
**Time:** {X} minutes

{Manual testing checklist}

---

## 📦 Deliverables Summary

**Files Created ({X}):**
```
✅ {file path}
✅ {file path}
```

**Files Modified ({X}):**
```
✅ {file path}
```

---

## ✅ Success Criteria Checklist

- [ ] All tests passing: {X}/{X}
- [ ] TypeScript: 0 errors
- [ ] **Theme compliance: All components use design tokens**
- [ ] **NO hardcoded colors, spacing, or font sizes**
- [ ] {Feature-specific criteria}
- [ ] No console errors or warnings
- [ ] Code follows patterns from previous PRs

---

## 💾 Git Commit

**When ready to commit:**

```bash
git add .
git commit -m "feat({scope}): {commit message}

- {Change 1}
- {Change 2}
- All styling uses centralized design system tokens
- Tests: {X}/{X} passing

Closes #{PR number}"
```

---

## 🔗 Integration Context

**What this PR builds on (from previous PRs):**
- {Pattern from PR X} → {How it's reused}
- {Pattern from PR Y} → {How it's reused}

**What this PR enables (for future PRs):**
- PR {X}: {How future PR will use this}
- PR {Y}: {How future PR will use this}

---

## 📚 Next Steps

After PR #{X} is complete and merged:

**Move to PR #{X+1}: {Next Feature}**
- File: `docs/tasks/pr{X+1}_tasks.md`
- {What it will do}
- Estimated time: {X-Y} hours
