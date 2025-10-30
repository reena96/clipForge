# Production Build File Access Fix

## Problem
Unable to import files or export videos in the production-built ClipForge application (DMG on macOS), while it works fine in development mode.

## Root Cause
macOS sandboxing and app signing require proper entitlements for file system access in production builds.

## Solution Applied

### 1. Added macOS Entitlements Files

Created two entitlement files required by electron-builder:

#### `entitlements.mac.plist` (Main Process)
- User-selected file read/write access
- Downloads folder access
- Movies/Videos folder access
- Pictures folder access (for thumbnails)
- Camera and microphone access (for recording)
- Network access
- JIT compilation and unsigned executable memory (Electron requirements)
- **Temporary full file system access** for testing (`/`)

#### `entitlements.mac.inherit.plist` (Child Processes)
- Minimal entitlements for renderer, GPU, and other helper processes
- Inherits security settings from main process

### 2. Updated `electron-builder.json`

Added to the `mac` section:
```json
"entitlements": "entitlements.mac.plist",
"entitlementsInherit": "entitlements.mac.inherit.plist",
"hardenedRuntime": true,
"gatekeeperAssess": false,
"extendInfo": {
  "NSCameraUsageDescription": "ClipForge needs access to your camera for webcam recording.",
  "NSMicrophoneUsageDescription": "ClipForge needs access to your microphone for audio recording.",
  "NSDocumentsFolderUsageDescription": "ClipForge needs access to your documents to save and load projects.",
  "NSDownloadsFolderUsageDescription": "ClipForge needs access to your downloads to import media files.",
  "NSDesktopFolderUsageDescription": "ClipForge needs access to your desktop to save exports."
}
```

### 3. Added Export File Dialog

Created dedicated `save-export-dialog` IPC handler with proper video file filters:
- MP4, WebM, MOV formats
- Default filename with timestamp
- Overwrite confirmation
- Directory creation support

Updated `ExportDialog.tsx` to use the new handler.

### 4. Improved Error Handling and Logging

**MediaImport.tsx:**
- Better error handling for drag-and-drop file paths
- Validation that file paths exist before attempting import
- Console logging for debugging

**mediaLibraryStore.ts:**
- Detailed logging at each import step (metadata extraction, thumbnail generation)
- Error collection and summary reporting
- Individual file failure doesn't stop batch import

## How to Test

### Rebuild the Application

```bash
npm run electron:build
```

The DMG will be created at: `release/ClipForge-0.1.0-arm64.dmg`

### Test File Import

1. Open the built app (install DMG and launch ClipForge)
2. Try **both** import methods:
   - Click the import area and use file picker
   - Drag and drop a video file onto the import area
3. Check Developer Tools Console (if accessible) for detailed logs

### Test File Export

1. Add clips to the timeline
2. Click Export
3. Choose export preset
4. Click "Browse" to select output location
5. Verify you can select any folder and save

### Debugging

If issues persist, check the Console app (macOS) for system-level errors:
1. Open Console.app
2. Filter for "ClipForge"
3. Look for permission-related errors

## Delete Media Items

**Already working!** Users can delete any media item:
- **Grid view**: Click the X button (✕) on thumbnail hover
- **List view**: Click "Delete" button in Actions column

This works for all imported media, including any default/demo videos.

## Known Limitations

### Temporary Full Access
The current entitlements grant temporary full file system access (`/`) for testing. For production release:

1. **Remove this line from `entitlements.mac.plist`:**
   ```xml
   <key>com.apple.security.temporary-exception.files.absolute-path.read-write</key>
   <array>
     <string>/</string>
   </array>
   ```

2. **Use proper scoped access instead:**
   - File picker dialogs (already implemented)
   - Bookmark-scoped access
   - User-selected file entitlements (already enabled)

### Code Signing
For distribution outside your dev machine:
- Requires Apple Developer account
- App must be signed and notarized
- Update `electron-builder.json` with signing identity

## Files Modified

1. **New files:**
   - `entitlements.mac.plist`
   - `entitlements.mac.inherit.plist`
   - `PRODUCTION_FILE_ACCESS_FIX.md` (this file)

2. **Modified files:**
   - `electron-builder.json` - Added mac entitlements and permissions
   - `electron/ipc-handlers.js` - Added `save-export-dialog` handler
   - `src/components/Export/ExportDialog.tsx` - Use new export dialog handler
   - `src/components/MediaLibrary/MediaImport.tsx` - Better error handling
   - `src/store/mediaLibraryStore.ts` - Detailed logging and error collection

## Windows Considerations

For Windows builds (`ClipForge Setup [version].exe`):
- No special entitlements needed (Windows permissions handled differently)
- May need to add to antivirus exceptions
- Windows Defender SmartScreen may show warning on first run (needs code signing for production)

## Next Steps

1. **Test the new build** on a clean macOS machine (or different user account)
2. **Verify both import and export** work correctly
3. **Check console logs** for any remaining permission errors
4. **Remove temporary full access** once confirmed working
5. **Set up code signing** for production distribution

## Support

If file access still doesn't work:
1. Check Console.app for detailed macOS permission errors
2. Verify the entitlements are being applied (check built app bundle)
3. Try running: `codesign -d --entitlements :- /path/to/ClipForge.app`

---

**Last Updated:** October 28, 2025
**Status:** Ready for testing
