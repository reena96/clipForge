# ClipForge - PR Task Breakdown

**72-Hour Sprint Timeline**

This directory contains detailed implementation tasks for all 7 PRs that make up the ClipForge MVP. Each PR is self-contained with complete context, code examples, and testing checklists.

---

## 📋 PR Overview

| PR | Feature | Time | Dependencies | Status |
|----|---------|------|--------------|--------|
| [PR1](./pr1_foundation_setup.md) | Foundation Setup | 4-5 hours | None | ⏳ Ready |
| [PR2](./pr2_timeline_editor.md) | Timeline Editor | 8-10 hours | PR1 | ⏳ Ready |
| [PR3](./pr3_playback.md) | Playback | 3-4 hours | PR1, PR2 | ⏳ Ready |
| [PR4](./pr4_recording.md) | Recording | 5-6 hours | PR1, PR2, PR3 | ⏳ Ready |
| [PR5](./pr5_export.md) | Export | 4-5 hours | PR1, PR2, PR3 | ⏳ Ready |
| [PR6](./pr6_media_library.md) | Media Library | 3-4 hours | PR1, PR2 | ⏳ Ready |
| [PR7](./pr7_polish.md) | Polish & Integration | 3-4 hours | PR1-6 | ⏳ Ready |

**Total Estimated Time:** 30-38 hours (well within 72-hour deadline)

---

## 🚀 Getting Started

### Prerequisites
Before starting PR1, ensure you have:
- Node.js 18+ installed
- npm or yarn installed
- Git configured
- Basic familiarity with Electron, React, and TypeScript

### Workflow

1. **Read the PR task file completely** before starting
2. **Follow the order**: PR1 → PR2 → PR3 → PR4 → PR5 → PR6 → PR7
3. **Each PR includes:**
   - Context review (which PRD sections to read)
   - Architecture references (exact code patterns)
   - Task breakdown (step-by-step subtasks)
   - Testing checklist (manual + automated)
   - Git commit template
4. **Complete all subtasks** in each PR before moving to the next
5. **Run tests** after each PR to ensure no regressions

---

## 📁 PR Task File Structure

Each `prX_*.md` file contains:

### 1. Pre-Implementation: Context Review
- **Specific PRD sections to read** (not full files, for token efficiency)
- **Relevant diagrams** (exact diagram numbers)
- **Architecture patterns** from previous PRs to reuse
- **Design system guidelines** for UI components

### 2. Key Architecture References
- **Data structures** (TypeScript interfaces)
- **Code patterns** (exact implementations to follow)
- **Integration points** (how this PR connects to others)

### 3. Theming & Styling Standards
- **Design tokens to use** (`var(--color-*)`, `var(--spacing-*)`)
- **Component styling patterns**
- **Validation checklist** (no hardcoded values)

### 4. Task Breakdown
- **Main tasks** with time estimates
- **Subtasks** with actionable steps
- **Code examples** (complete implementations, not just snippets)
- **Styling guidelines** for each component

### 5. Testing & Verification
- **Automated tests** to run
- **Manual testing** checklists
- **Theme validation** (grep for hardcoded colors)
- **TypeScript validation** (0 errors)

### 6. Deliverables Summary
- **Files created** (complete list)
- **Files modified** (what changed)

### 7. Success Criteria Checklist
- **All tests passing**
- **No TypeScript errors**
- **Theme compliance**
- **Feature-specific criteria**

### 8. Git Commit Template
- **Conventional commit format**
- **Detailed description**
- **Reference to PR number**

### 9. Integration Context
- **What this PR builds on** (from previous PRs)
- **What this PR enables** (for future PRs)

### 10. Next Steps
- **Link to next PR** task file

---

## 🎯 Key Principles

### Context Efficiency
Each PR task uses **section-level references** instead of "read the entire file":
```markdown
Read: docs/prd/features/timeline-editing.md
- Section 2: Core Requirements → Multi-track support
- Section 4.2: Timeline State Management (lines 45-67)
```
**Why:** Saves ~5.5-6x tokens (800 vs 6000 per context review)

### Design System Compliance
**CRITICAL:** All UI components must use the centralized design system:
- ✅ Colors: `var(--color-primary)`, `var(--color-error)`, etc.
- ✅ Spacing: `var(--spacing-sm)`, `var(--spacing-md)`, etc.
- ✅ Typography: `var(--font-size-lg)`, `var(--font-weight-bold)`, etc.
- ❌ NO hardcoded values: `#007AFF`, `16px`, `600`, etc.

**Validation:** Each PR includes a grep command to catch violations:
```bash
grep -r "#[0-9A-Fa-f]\{6\}" src/components/NewComponent
# Expected: No matches
```

### UX Enhancements Integrated
Each PR includes relevant UX enhancements from `UX-ENHANCEMENTS.md`:
- **PR1:** Auto-save, keyboard shortcuts, tooltips
- **PR2:** Undo/redo, visual drag feedback, minimap, frame stepping
- **PR3:** Playback speed control, loop region
- **PR4:** Recording countdown, system tray indicator, quick actions
- **PR5:** Export presets, detailed progress feedback
- **PR6:** Grid/list toggle, batch import progress, media inspector
- **PR7:** Dark mode, error handling, performance optimization

**Total added time:** ~17 hours across all PRs
**Perceived quality gain:** 10x improvement

---

## 📊 Progress Tracking

### How to Track Your Progress

1. **Mark PRs as complete** by updating the status table above
2. **Run cumulative tests** after each PR:
   ```bash
   npm test
   # Should show increasing test count: 5 → 15 → 25 → ...
   ```
3. **Verify no regressions**: All previous PR tests must still pass

### Checkpoints

**After PR1:**
- [ ] Electron app launches
- [ ] Auto-save works (30-second interval)
- [ ] Keyboard shortcuts work (press `?` to see legend)

**After PR2:**
- [ ] Timeline displays clips
- [ ] Drag & drop works
- [ ] Undo/redo works (Cmd/Ctrl+Z)
- [ ] Frame stepping works (←/→)

**After PR3:**
- [ ] Video plays in preview
- [ ] Playback syncs with timeline playhead
- [ ] Speed control works (0.25x to 2x)

**After PR4:**
- [ ] Screen recording works
- [ ] Countdown shows before recording
- [ ] System tray indicator appears during recording
- [ ] Post-recording toast with quick actions

**After PR5:**
- [ ] Export dialog shows all presets
- [ ] FFmpeg export works
- [ ] Progress bar updates in real-time
- [ ] Exported video is playable

**After PR6:**
- [ ] Import media files
- [ ] Media library shows thumbnails
- [ ] Drag from library to timeline works
- [ ] Grid/list toggle works

**After PR7:**
- [ ] Dark mode works (Cmd/Ctrl+Shift+D)
- [ ] Error boundary catches errors
- [ ] Timeline renders at 60fps
- [ ] Demo video created
- [ ] Build succeeds

---

## 🛠️ Development Commands

```bash
# Install dependencies (before PR1)
npm install

# Run dev server (all PRs)
npm run dev

# Run tests (after each PR)
npm test

# Run specific test file
npm test -- src/stores/timelineStore.test.ts

# TypeScript validation (after each PR)
npx tsc --noEmit

# Linter (PR7)
npm run lint

# Build production app (PR7)
npm run build

# Package app (optional, PR7)
npm run package
```

---

## 📚 Documentation References

### Core PRDs
- [MASTER-PRD](../prd/MASTER-PRD.md) - Overall project scope
- [UX Enhancements](../prd/UX-ENHANCEMENTS.md) - All UX improvements
- [Design System](../prd/technical/design-system.md) - Theming guide

### Feature PRDs
- [Timeline Editing](../prd/features/timeline-editing.md)
- [Playback](../prd/features/playback.md)
- [Recording](../prd/features/recording.md)
- [Export](../prd/features/export.md)
- [Media Library](../prd/features/media-library.md)

### Technical Docs
- [Architecture](../prd/technical/architecture.md)
- [Tech Stack Decisions](../prd/technical/tech-stack.md)

### Diagrams
All 61 diagrams are in `docs/diagrams/` organized by feature.

---

## 🐛 Troubleshooting

### Common Issues

**Issue:** TypeScript errors after installing dependencies
```bash
# Solution: Ensure @types packages are installed
npm install --save-dev @types/react @types/node
```

**Issue:** FFmpeg not found
```bash
# Solution: FFmpeg is bundled with @ffmpeg-installer/ffmpeg
npm install @ffmpeg-installer/ffmpeg
```

**Issue:** Electron window not opening
```bash
# Solution: Check electron/main.js for errors
# Ensure BrowserWindow creation is correct
```

**Issue:** Tests failing after PR merge
```bash
# Solution: Run all tests to identify regression
npm test
# Fix any broken tests before proceeding to next PR
```

**Issue:** Hardcoded colors detected
```bash
# Solution: Replace with CSS variables
# Bad:  color: #007AFF;
# Good: color: var(--color-primary);
```

---

## 🎓 Learning Resources

If you get stuck on a specific technology:

- **Electron:** https://www.electronjs.org/docs/latest/
- **React Hooks:** https://react.dev/reference/react
- **Zustand:** https://github.com/pmndrs/zustand
- **@dnd-kit:** https://docs.dndkit.com/
- **FFmpeg:** https://ffmpeg.org/documentation.html
- **Video.js:** https://videojs.com/guides/

---

## ✅ Final Checklist (Before Considering MVP Complete)

After completing all 7 PRs:

- [ ] All tests passing (100%)
- [ ] TypeScript: 0 errors
- [ ] Linter: 0 warnings
- [ ] No console errors in dev mode
- [ ] No console errors in production build
- [ ] All keyboard shortcuts documented in `?` legend
- [ ] Dark mode works
- [ ] Complete workflow works: Import → Edit → Record → Export
- [ ] Demo video created
- [ ] Build succeeds: `npm run build`
- [ ] Packaged app runs (optional)

---

## 🎉 Success!

Once all 7 PRs are complete and merged, you have:

✅ A fully functional video editor
✅ Professional UX (undo/redo, keyboard shortcuts, dark mode)
✅ 60fps performance
✅ Platform-specific export presets
✅ Screen/webcam recording
✅ Centralized design system
✅ Comprehensive testing

**Total Development Time:** 30-38 hours
**Within 72-hour deadline:** ✅

---

## 📞 Support

If you have questions about the PR tasks:
1. Re-read the specific PR task file
2. Check the referenced PRD sections
3. Review the architecture diagrams
4. Look at code examples in the task file

Each task file is designed to be **self-contained** with all the context needed to complete the PR independently.

---

**Last Updated:** October 27, 2025
**Maintainer:** ClipForge Team
