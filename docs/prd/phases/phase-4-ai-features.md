# Phase 4: AI Features

**Version:** 1.0
**Last Updated:** October 27, 2025
**Timeline:** After Phase 3 (Stretch Goals) complete
**Priority:** Enhancement/Innovation

---

## Overview

Phase 4 introduces intelligent automation features inspired by modern AI-powered video editors like Gling AI. These features leverage machine learning and audio/video analysis to automate tedious editing tasks and enhance content quality.

**Core Objective:** Use AI to automate repetitive editing tasks, improve content quality, and enable creators to focus on storytelling rather than technical editing.

**IMPORTANT:** These features are only implemented after ALL Phase 1, Phase 2, and key Phase 3 requirements are complete.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 3: Stretch Goals](./phase-3-stretch-goals.md)
- [AI Features Detail](../features/ai-features.md)
- [Architecture](../technical/architecture.md)

---

## AI Feature Set

Inspired by Gling AI and modern editing tools:

| Feature | Description | Impact | Complexity |
|---------|-------------|--------|------------|
| **Auto Transcription** | Convert speech to text with timestamps | Enables search, captions, analysis | Medium |
| **Cut Bad Takes** | Detect and remove false starts, mistakes | Saves hours of manual editing | High |
| **Make Shorts** | Auto-generate 30-60s clips from long videos | Maximizes content repurposing | High |
| **Cut Silences** | Remove silent sections automatically | Faster pacing, more engaging | Low |
| **Remove Filler Words** | Eliminate "um," "uh," "like," etc. | Professional narration | Medium |
| **Jump Cut Zoom** | Add subtle zoom during jump cuts | Dynamic visual interest | Low |
| **Enhance Audio** | Improve audio quality (denoise, normalize) | Professional sound quality | Medium |
| **AI Background** | Replace or blur background | Studio-quality appearance | High |

---

## Feature Priority Order

### Phase 4A: Foundation (Days 1-2)
**Quick wins and infrastructure**

1. **Cut Silences** (P1)
   - Highest impact, easiest implementation
   - Pure FFmpeg-based, no ML required
   - Immediate value to users

2. **Auto Transcription** (P1)
   - Enables other AI features
   - Uses OpenAI Whisper API or local model
   - Foundation for filler word and bad take detection

### Phase 4B: Content Automation (Days 3-5)
**Intelligent editing assistance**

3. **Remove Filler Words** (P1)
   - High impact, moderate complexity
   - Depends on transcription
   - Significant time savings

4. **Cut Bad Takes** (P2)
   - Depends on transcription
   - Audio analysis + transcript confidence
   - Complex but valuable

5. **Enhance Audio** (P2)
   - FFmpeg filters or AI models
   - Immediate quality improvement
   - Moderate complexity

### Phase 4C: Advanced Features (Days 6-10)
**Creative and complex automation**

6. **Jump Cut Zoom** (P2)
   - Visual polish for jump cuts
   - Pure video processing
   - Nice-to-have enhancement

7. **Make Shorts** (P3)
   - Complex segment scoring
   - Multiple analysis methods
   - High value but time-intensive

8. **AI Background** (P3)
   - Most complex implementation
   - Requires ML models (MediaPipe, Rembg, MODNet)
   - GPU acceleration needed
   - Nice-to-have feature

---

## 1. Auto Transcription

### User Story
As a creator, I want automatic transcription so I can add captions and search content.

### Acceptance Criteria
- Upload video or use timeline composition
- Transcribe audio to text with timestamps
- Display transcript in side panel
- Edit transcript manually
- Export as SRT/VTT for captions
- Search transcript to jump to moments

### Technical Implementation

**Option A: OpenAI Whisper API**
- Send audio file to Whisper API
- Receive timestamped transcript
- Format: `[{"start": 0.0, "end": 2.5, "text": "Hello"}]`
- Cost: ~$0.006/minute
- Best for: Production use, fast results

**Option B: AssemblyAI**
- Real-time or async transcription
- Speaker detection
- Higher accuracy for multiple speakers
- Cost: ~$0.01/minute
- Best for: Multi-speaker content

**Option C: Local Whisper (faster-whisper)**
- Run locally via Python subprocess
- No API costs
- Slower but private
- Best for: Privacy-sensitive content

### Implementation Notes
```python
# Example: Local Whisper integration
import whisper

model = whisper.load_model("base")
result = model.transcribe("audio.mp3")

# Returns:
{
  "segments": [
    {
      "start": 0.0,
      "end": 2.5,
      "text": "Hello, welcome to my video"
    }
  ]
}
```

---

## 2. Cut Silences

### User Story
As a creator, I want silence removal so my videos are more engaging.

### Acceptance Criteria
- Detect silences (< -40dB)
- Minimum silence duration (0.3s)
- Remove or shorten silences
- Preserve natural pauses (keep first 0.2s)
- Preview before/after
- Adjustable sensitivity

### Technical Implementation

**Algorithm:**
1. Analyze audio waveform
2. Identify segments below threshold (-40dB)
3. Filter by minimum duration (0.3s)
4. Create cut list
5. Apply cuts with smooth transitions (10ms crossfade)

**FFmpeg Command:**
```bash
ffmpeg -i input.mp4 -af "silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB" output.mp4
```

**Alternative: pydub**
```python
from pydub import AudioSegment
from pydub.silence import split_on_silence

audio = AudioSegment.from_file("audio.mp3")
chunks = split_on_silence(
    audio,
    min_silence_len=300,  # 300ms
    silence_thresh=-40    # -40dB
)
```

---

## 3. Remove Filler Words

### User Story
As a creator, I want filler word removal so narration is cleaner.

### Acceptance Criteria
- Detect "um," "uh," "like," "so," "you know"
- Show list of detected fillers with timestamps
- Select which to remove
- One-click remove all
- Smooth transitions at cut points
- Preserve timing context

### Technical Implementation

**Algorithm:**
1. Transcribe audio with word-level timestamps (Whisper API)
2. Match filler word patterns:
   - "um", "uh", "er", "ah"
   - "like" (when not meaningful - context detection)
   - "you know", "sort of", "kind of"
3. Create cut list with timestamps
4. Remove audio segments using pydub
5. Apply 10ms crossfade at cuts

**Challenges:**
- Context-aware "like" detection (is it a filler or meaningful?)
- Preserving natural speech rhythm
- Avoiding over-cutting

**Libraries:**
- Whisper for word-level timestamps
- pydub for audio splicing
- Custom filler word dictionary

---

## 4. Cut Bad Takes

### User Story
As a creator, I want AI to identify and cut bad takes so editing is faster.

### Acceptance Criteria
- Analyze recording for false starts
- Detect long pauses (> 2s)
- Identify low-confidence transcript sections
- Suggest cuts to user
- One-click accept/reject
- Preserve natural pacing

### Technical Implementation

**Algorithm:**
1. Transcribe audio with confidence scores
2. Identify segments with:
   - Low confidence (< 70%)
   - Long silences (> 2s)
   - Repeated phrases (comparing adjacent segments)
3. Mark as "bad take" candidates
4. Present UI with suggested cuts
5. Apply cuts to timeline on user approval

**Libraries:**
- pydub for audio analysis
- difflib for phrase comparison
- Custom threshold tuning

**Example:**
```python
import difflib

# Detect repeated phrases
def detect_repeated_segments(segments):
    repeated = []
    for i in range(len(segments) - 1):
        similarity = difflib.SequenceMatcher(
            None,
            segments[i]['text'],
            segments[i+1]['text']
        ).ratio()
        if similarity > 0.8:  # 80% similar
            repeated.append(segments[i])
    return repeated
```

---

## 5. Enhance Audio

### User Story
As a creator, I want audio enhancement so sound quality is professional.

### Acceptance Criteria
- Remove background noise
- Normalize volume levels
- Apply compression for consistency
- Enhance clarity (EQ)
- Preview before/after
- One-click enhance

### Technical Implementation

**Option A: FFmpeg Audio Filters**
```bash
ffmpeg -i input.mp4 -af "afftdn=nf=-20,highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11" output.mp4
```

Filters explained:
- `afftdn=nf=-20`: Denoise (noise floor -20dB)
- `highpass=f=80`: Remove low rumble below 80Hz
- `loudnorm`: Normalize to broadcast standards

**Option B: AI-based (Adobe Enhance Speech API)**
- Adobe API for professional enhancement
- Better quality but requires API
- Cost: ~$0.05/minute

**Option C: Local AI (RNNoise)**
- Open-source noise suppression
- Good balance of quality and control
- Free, runs locally

---

## 6. Jump Cut Zoom

### User Story
As a creator, I want automatic jump cut zoom so content is more dynamic.

### Acceptance Criteria
- Detect jump cuts in timeline
- Add subtle zoom (105-110%) at cuts
- Alternate zoom in/out for variety
- Smooth easing (ease-in-out)
- Configurable zoom amount
- Preview effect

### Technical Implementation

**Algorithm:**
1. Identify all cut points in timeline
2. For each cut:
   - Determine zoom direction (alternate)
   - Apply scale transform (1.0 → 1.08 → 1.0)
   - Duration: 0.3s ease-in-out
3. Render with FFmpeg scale filter

**FFmpeg Command (per segment):**
```bash
ffmpeg -i input.mp4 -vf "zoompan=z='if(lte(time,0.3),1+0.08*time/0.3,1.08)':d=1" output.mp4
```

---

## 7. Make Shorts

### User Story
As a creator, I want to auto-generate shorts so I can repurpose content.

### Acceptance Criteria
- Select long video (10+ minutes)
- AI identifies 3-5 highlight moments
- Suggests 30-60s clips
- Preview each short
- One-click export all shorts
- Optimized for vertical (9:16) format

### Technical Implementation

**Algorithm:**
1. **Audio analysis:** Find peaks in volume/energy
2. **Transcript analysis:** Identify self-contained ideas
3. **Visual analysis:** Detect scene changes
4. **Score segments** by:
   - Audio energy (librosa)
   - Speaking rate (faster = more engaging)
   - Visual motion (OpenCV)
   - Semantic completeness (Sentence-BERT)
5. Extract top-scoring 30-60s segments
6. Add intro/outro if needed
7. Reformat to vertical (9:16)

**Libraries:**
- librosa for audio feature extraction
- OpenCV for scene detection
- Sentence-BERT for semantic analysis

---

## 8. AI Background Replacement

### User Story
As a creator, I want AI background replacement so videos look studio-quality.

### Acceptance Criteria
- Detect person in video
- Remove/blur background
- Replace with custom background
- Real-time preview
- Apply to full clip or timeline
- Smooth edges (no artifacts)

### Technical Implementation

**Option A: MediaPipe Selfie Segmentation**
- Real-time person segmentation
- Run in browser (WASM) or via Python
- Fast but moderate quality

**Option B: Rembg (U2-Net model)**
- High-quality background removal
- Frame-by-frame processing
- Slower but better quality

**Option C: MODNet**
- Specialized for video
- Temporal consistency (no flickering)
- Good balance of speed and quality
- **Recommended for this project**

**Processing Pipeline:**
1. Extract frames from video
2. Run segmentation model on each frame
3. Create alpha mask
4. Composite with new background
5. Re-encode to video

**Performance:**
- GPU acceleration required for real-time
- Pre-render option for high quality

---

## AI Features Architecture

### System Design

```
┌─────────────────────────────────────────────────────┐
│                  ClipForge Main App                 │
│                    (Electron/Tauri)                 │
└─────────────────┬───────────────────────────────────┘
                  │
                  ├──> Local Processing
                  │    ├─ FFmpeg (cuts, effects)
                  │    ├─ Whisper (local transcription)
                  │    └─ Audio analysis (pydub, librosa)
                  │
                  ├──> Cloud APIs
                  │    ├─ OpenAI Whisper API
                  │    ├─ AssemblyAI
                  │    └─ Adobe Enhance (optional)
                  │
                  └──> Python Subprocess
                       ├─ ML models (MediaPipe, Rembg)
                       ├─ Audio processing (pydub)
                       └─ Video analysis (OpenCV)
```

### Integration Approach

**1. Main Process (Electron/Tauri):**
- Handles UI and user interactions
- Manages timeline state
- Invokes AI processing via IPC

**2. AI Processing Service:**
- Runs as separate Node.js or Python process
- Receives jobs via IPC/API calls
- Returns results asynchronously

**3. Job Queue:**
- Queue AI jobs (transcription, silence removal, etc.)
- Process in background
- Update UI with progress

### Example AI Job Flow

```
User clicks "Cut Silences"
  → Main process sends job to AI service
  → AI service analyzes audio
  → Returns cut list with timestamps
  → Main process applies cuts to timeline
  → User previews and confirms
  → Export with cuts applied
```

---

## Implementation Roadmap

### Phase 4A: Foundation (Days 1-2)
1. Set up Python subprocess integration
2. Implement job queue for AI tasks
3. Add OpenAI Whisper API integration
4. Test transcription pipeline
5. Implement Cut Silences feature

**Deliverable:** Working transcription + silence removal

---

### Phase 4B: Quick Wins (Days 3-5)
1. Remove Filler Words (transcript + audio splicing)
2. Enhance Audio (FFmpeg filters)
3. UI for AI feature controls
4. Progress indicators for AI jobs

**Deliverable:** Three working AI features with UI

---

### Phase 4C: ML Features (Days 6-10)
1. Cut Bad Takes (audio analysis + transcript)
2. Jump Cut Zoom (visual effects)
3. Make Shorts (segment scoring)
4. Testing and optimization

**Deliverable:** Six AI features complete

---

### Phase 4D: Advanced (Days 11+)
1. AI Background (MediaPipe or MODNet)
2. Custom ML model fine-tuning
3. Performance optimization
4. GPU acceleration

**Deliverable:** Complete AI feature set

---

## Technical Requirements

### Python Dependencies
```txt
whisper
pydub
librosa
opencv-python
sentence-transformers
torch
mediapipe
rembg
numpy
```

### API Keys Required
```bash
# .env
OPENAI_API_KEY=your_openai_api_key_here
ASSEMBLYAI_API_KEY=your_assemblyai_api_key_here
```

### Hardware Requirements
- **Minimum:** 8GB RAM, CPU processing only
- **Recommended:** 16GB RAM, NVIDIA GPU for background removal
- **Optimal:** 32GB RAM, CUDA-enabled GPU for real-time processing

---

## Success Metrics

### Phase 4 Success Criteria
- 🤖 Cut silences working
- 🤖 Remove filler words functional
- 🤖 Auto transcription complete
- 🤖 At least 3 AI features implemented
- 🤖 UI for AI controls polished
- 🤖 Performance acceptable (no blocking)

### Quality Indicators
- AI features save measurable time (vs manual editing)
- Transcription accuracy > 90%
- Filler word detection precision > 85%
- No crashes during AI processing
- Clear progress indicators for long operations

---

## Dependencies

**Requires:**
- Phase 2 (Core Features) complete
- Phase 3 (Key Stretch Goals) complete
- Python 3.8+ installed
- FFmpeg with advanced filter support
- API keys for cloud services (optional)

**External APIs:**
- OpenAI Whisper API (optional)
- AssemblyAI (optional)
- Adobe Enhance (optional)

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| **API costs exceed budget** | Expensive to use | Implement local Whisper as fallback |
| **ML models too slow** | Poor UX | Show progress, allow background processing |
| **GPU not available** | Background removal doesn't work | Graceful degradation, CPU fallback |
| **Transcription accuracy low** | Filler word detection fails | Allow manual correction, tunable thresholds |
| **Python integration complex** | Development delays | Start simple with subprocess, iterate |

---

## Next Steps

After implementing Phase 4:
1. User testing of AI features
2. Performance optimization
3. Documentation of AI workflows
4. Marketing/demo videos showcasing AI capabilities

---

**Related Documentation:**
- [AI Features Detail](../features/ai-features.md) - Detailed implementation guides
- [Architecture](../technical/architecture.md) - Python integration architecture
- [Tech Stack](../technical/tech-stack.md) - AI technology decisions
