# PR4 Recording Audio Flow Documentation

## Complete Audio Processing Flow for All Modes

### Screen Mode

#### Screen + None
```
1. getDisplayMedia(audio: false)
2. addAudioToStream(screenStream, 'none')
   → Returns: video tracks only
```

#### Screen + Microphone
```
1. getDisplayMedia(audio: false)
2. addAudioToStream(screenStream, 'microphone')
   → getMicrophoneStream()
   → Returns: video tracks + mic audio tracks
```

#### Screen + System Audio
```
1. getDisplayMedia(audio: true)
2. addAudioToStream(screenStream, 'system', screenStream)
   → Extracts system audio tracks from screenStream
   → Returns: video tracks + system audio tracks
```

#### Screen + System + Mic (FIXED)
```
1. getDisplayMedia(audio: true)
2. addAudioToStream(screenStream, 'both', screenStream)
   → getMicrophoneStream()
   → Extract system audio tracks from screenStream
   → mixAudioStreams([micStream, systemAudioStream])
     • Creates AudioContext
     • Extracts audio tracks from each stream
     • Creates MediaStreamSource for each (audio only)
     • Connects all sources to destination
   → Returns: video tracks + mixed audio tracks
```

### Webcam Mode

#### Webcam + None
```
1. getUserMedia(video: true, audio: false)
2. addAudioToStream(webcamStream, 'none')
   → Returns: video tracks only
```

#### Webcam + Microphone
```
1. getUserMedia(video: true, audio: false)
2. addAudioToStream(webcamStream, 'microphone')
   → getMicrophoneStream()
   → Returns: video tracks + mic audio tracks
```

#### Webcam + System Audio
```
1. getUserMedia(video: true, audio: false)
2. getSystemAudioStream()
   → getDisplayMedia(video: true, audio: true)
   → Stop video tracks (keep audio only)
3. addAudioToStream(webcamStream, 'system', systemAudioStream)
   → Extracts system audio tracks
   → Returns: video tracks + system audio tracks
```

#### Webcam + System + Mic
```
1. getUserMedia(video: true, audio: false)
2. getSystemAudioStream()
   → getDisplayMedia(video: true, audio: true)
   → Stop video tracks (keep audio only)
3. addAudioToStream(webcamStream, 'both', systemAudioStream)
   → getMicrophoneStream()
   → Extract system audio tracks
   → mixAudioStreams([micStream, systemAudioStream])
   → Returns: video tracks + mixed audio tracks
```

### PiP Mode (Screen + Webcam)

#### PiP + None
```
1. getDisplayMedia(audio: false) → screenStream
2. getUserMedia(video: true, audio: false) → webcamStream
3. compositeStreams(screenStream, webcamStream)
   → Canvas compositor combines video
4. addAudioToStream(compositeStream, 'none')
   → Returns: composite video only
```

#### PiP + Microphone
```
1. getDisplayMedia(audio: false) → screenStream
2. getUserMedia(video: true, audio: false) → webcamStream
3. compositeStreams(screenStream, webcamStream)
4. addAudioToStream(compositeStream, 'microphone')
   → getMicrophoneStream()
   → Returns: composite video + mic audio
```

#### PiP + System Audio
```
1. getDisplayMedia(audio: true) → screenStream
2. getUserMedia(video: true, audio: false) → webcamStream
3. compositeStreams(screenStream, webcamStream)
   → Composite video includes system audio from screenStream
4. addAudioToStream(compositeStream, 'system', compositeStream)
   → Extracts system audio tracks
   → Returns: composite video + system audio
```

#### PiP + System + Mic
```
1. getDisplayMedia(audio: true) → screenStream
2. getUserMedia(video: true, audio: false) → webcamStream
3. compositeStreams(screenStream, webcamStream)
   → Composite video includes system audio
4. addAudioToStream(compositeStream, 'both', compositeStream)
   → getMicrophoneStream()
   → Extract system audio tracks from compositeStream
   → mixAudioStreams([micStream, systemAudioStream])
   → Returns: composite video + mixed audio
```

## Key Improvements in Audio Mixing

### Problem (Before Fix)
When mixing "both" audio sources, we were passing entire streams (video + audio) to AudioContext:
```typescript
// WRONG - includes video tracks
const source = audioContext.createMediaStreamSource(stream);
```

This could cause:
- Audio distortion
- Unnecessary processing of video tracks
- Potential crashes in AudioContext

### Solution (After Fix)
Now we explicitly extract only audio tracks before mixing:
```typescript
// CORRECT - audio tracks only
const systemAudioTracks = systemAudioStream?.getAudioTracks() || [];
if (systemAudioTracks.length > 0) {
  streamsToMix.push(new MediaStream(systemAudioTracks));
}
```

And `mixAudioStreams` double-checks by extracting audio:
```typescript
audioStreams.forEach(stream => {
  const audioTracks = stream.getAudioTracks(); // Only audio
  if (audioTracks.length > 0) {
    const source = audioContext.createMediaStreamSource(
      new MediaStream(audioTracks) // Pure audio stream
    );
    source.connect(destination);
  }
});
```

## Reuse Strategy

### Helper Functions (4 total)
1. **getMicrophoneStream()** - Used 12 times (once per mode/audio combo needing mic)
2. **getSystemAudioStream()** - Used 2 times (webcam + system/both)
3. **mixAudioStreams()** - Used 3 times (each mode with 'both' audio)
4. **addAudioToStream()** - Used 3 times (once per recording mode)

### Logic Reuse Matrix

| Helper Function | Screen | Webcam | PiP | Total Uses |
|-----------------|--------|--------|-----|------------|
| `getMicrophoneStream()` | 2 | 2 | 2 | 6 potential |
| `getSystemAudioStream()` | 0 | 2 | 0 | 2 actual |
| `mixAudioStreams()` | 1 | 1 | 1 | 3 potential |
| `addAudioToStream()` | 1 | 1 | 1 | 3 always |

**Total Reuse:** All audio logic flows through the same 4 helper functions.

## Testing Checklist

### Screen Mode
- [ ] Screen + None (no audio)
- [ ] Screen + Microphone (clear mic audio)
- [ ] Screen + System (clear system audio)
- [ ] Screen + System + Mic (both mixed clearly, no distortion)

### Webcam Mode
- [ ] Webcam + None (no audio)
- [ ] Webcam + Microphone (clear mic audio)
- [ ] Webcam + System (clear system audio, extra permission dialog expected)
- [ ] Webcam + System + Mic (both mixed clearly, no distortion)

### PiP Mode
- [ ] PiP + None (no audio)
- [ ] PiP + Microphone (clear mic audio)
- [ ] PiP + System (clear system audio)
- [ ] PiP + System + Mic (both mixed clearly, no distortion)

### Edge Cases
- [ ] Safari warning shows for system audio (Safari doesn't support it)
- [ ] No audio warning shows when system audio checkbox unchecked
- [ ] Webcam system audio requests 2 permissions (webcam + screen share for audio)
- [ ] All tracks properly stopped on cancel
- [ ] Audio levels balanced when mixing (not too quiet/loud)

## Audio Quality Notes

- **Sample Rate:** Default (typically 48kHz)
- **Channels:** Stereo preserved from both sources
- **Mixing Method:** AudioContext linear mixing (equal volume)
- **Codec:** VP9 with WebM container (if supported, fallback to VP8)
- **Bitrate:** 5 Mbps video + default audio
