import { create } from 'zustand';
import { compositeStreams } from '@/utils/canvasCompositor';

type RecordingMode = 'screen' | 'webcam' | 'pip';
type AudioSource = 'none' | 'microphone' | 'system' | 'both';

// Helper function to get microphone stream
async function getMicrophoneStream(): Promise<MediaStream> {
  return await navigator.mediaDevices.getUserMedia({
    audio: true,
    video: false,
  });
}

// Helper function to get system audio via screen share (for webcam mode)
async function getSystemAudioStream(): Promise<MediaStream> {
  const screenStream = await navigator.mediaDevices.getDisplayMedia({
    video: true, // Need video to get audio
    audio: true,
  });
  // Stop the screen video track (we only wanted audio)
  screenStream.getVideoTracks().forEach(track => track.stop());
  return screenStream;
}

// Helper function to mix multiple audio streams using Web Audio API
function mixAudioStreams(audioStreams: MediaStream[]): MediaStream {
  const audioContext = new AudioContext();
  const destination = audioContext.createMediaStreamDestination();

  // Connect all audio streams to the destination
  audioStreams.forEach(stream => {
    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length > 0) {
      const source = audioContext.createMediaStreamSource(
        new MediaStream(audioTracks)
      );
      source.connect(destination);
    }
  });

  return destination.stream;
}

// Helper function to add audio to a video stream based on audio source
async function addAudioToStream(
  videoStream: MediaStream,
  audioSource: AudioSource,
  systemAudioStream?: MediaStream
): Promise<MediaStream> {
  const videoTracks = videoStream.getVideoTracks();

  if (audioSource === 'none') {
    // No audio, just return video
    return new MediaStream(videoTracks);
  }

  if (audioSource === 'microphone') {
    // Just microphone audio
    const micStream = await getMicrophoneStream();
    return new MediaStream([...videoTracks, ...micStream.getAudioTracks()]);
  }

  if (audioSource === 'system') {
    // Just system audio
    const systemAudioTracks = systemAudioStream?.getAudioTracks() || [];
    return new MediaStream([...videoTracks, ...systemAudioTracks]);
  }

  if (audioSource === 'both') {
    // Mix microphone + system audio
    const micStream = await getMicrophoneStream();
    const streamsToMix: MediaStream[] = [micStream];

    // Extract system audio tracks (avoid mixing video tracks)
    const systemAudioTracks = systemAudioStream?.getAudioTracks() || [];
    if (systemAudioTracks.length > 0) {
      streamsToMix.push(new MediaStream(systemAudioTracks));
    }

    const mixedAudioStream = mixAudioStreams(streamsToMix);
    return new MediaStream([...videoTracks, ...mixedAudioStream.getAudioTracks()]);
  }

  return videoStream;
}

interface RecordingStore {
  isRecording: boolean;
  isPaused: boolean;
  recordingMode: RecordingMode | null;
  duration: number;
  countdown: number | null;
  mediaRecorder: MediaRecorder | null;
  chunks: Blob[];
  countdownIntervalId: number | null;
  durationIntervalId: number | null;
  compositorCleanup: (() => void) | null;
  pendingStream: MediaStream | null;

  requestPermissionsAndStartCountdown: (mode: RecordingMode, audioSource: AudioSource) => Promise<void>;
  cancelCountdown: () => void;
  startRecording: () => void;
  stopRecording: () => Promise<string>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  reset: () => void;
}

const initialState = {
  isRecording: false,
  isPaused: false,
  recordingMode: null,
  duration: 0,
  countdown: null,
  mediaRecorder: null,
  chunks: [],
  countdownIntervalId: null,
  durationIntervalId: null,
  compositorCleanup: null,
  pendingStream: null,
};

export const useRecordingStore = create<RecordingStore>((set, get) => ({
  ...initialState,

  requestPermissionsAndStartCountdown: async (mode, audioSource = 'system') => {
    try {
      let stream: MediaStream;

      // Request permissions FIRST (must be in user gesture handler)
      if (mode === 'screen') {
        const requestAudio = audioSource === 'system' || audioSource === 'both';

        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            // @ts-ignore - mediaSource is valid but TypeScript doesn't recognize it
            mediaSource: 'screen',
          },
          audio: requestAudio,
        });

        // Add appropriate audio based on audioSource
        stream = await addAudioToStream(screenStream, audioSource, screenStream);
      } else if (mode === 'webcam') {
        const webcamStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: false, // We'll add audio separately using helper
        });

        // If user wants system audio, get screen share for audio only
        const systemAudioStream = (audioSource === 'system' || audioSource === 'both')
          ? await getSystemAudioStream()
          : undefined;

        // Add appropriate audio based on audioSource
        stream = await addAudioToStream(webcamStream, audioSource, systemAudioStream);
      } else {
        // PiP mode: Get both streams first
        const requestSystemAudio = audioSource === 'system' || audioSource === 'both';

        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            // @ts-ignore - mediaSource is valid but TypeScript doesn't recognize it
            mediaSource: 'screen',
          },
          audio: requestSystemAudio,
        });
        const webcamStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 360 },
          audio: false,
        });

        const { stream: compositeStream, cleanup } = compositeStreams({
          screenStream,
          webcamStream,
          webcamPosition: 'bottom-right',
        });

        set({ compositorCleanup: cleanup });

        // Add appropriate audio based on audioSource (compositeStream already has system audio if requested)
        stream = await addAudioToStream(compositeStream, audioSource, compositeStream);
      }

      // Warn user if no audio tracks (but only if they selected system/microphone/both audio)
      if (audioSource !== 'none' && (mode === 'screen' || mode === 'pip') && stream.getAudioTracks().length === 0) {
        console.warn('⚠️ No audio tracks detected! Did you forget to check "Share audio" in the screen share dialog?');

        // Detect if Safari (which doesn't support system audio capture)
        const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

        const message = isSafari && (audioSource === 'system' || audioSource === 'both')
          ? '⚠️ No audio detected!\n\n' +
            'Safari does not support system audio capture for screen recordings.\n\n' +
            'To record with audio:\n' +
            '• Use Chrome, Edge, or Brave browser instead\n' +
            '• OR select "Microphone" audio instead\n\n' +
            'Click OK to continue without audio, or Cancel to stop.'
          : '⚠️ No audio detected!\n\n' +
            'Your recording will have no sound.\n\n' +
            'To record audio:\n' +
            '1. Click OK to cancel\n' +
            '2. Click record again\n' +
            '3. In the screen share dialog, check "Share audio" or "Share tab audio"\n' +
            '4. Then click Share\n\n' +
            'Click OK to cancel, or Cancel to continue without audio.';

        const shouldRetry = window.confirm(message);

        // Helper to cleanup and cancel recording
        const cancelRecording = () => {
          stream.getTracks().forEach(track => track.stop());
          const cleanup = get().compositorCleanup;
          if (cleanup) {
            cleanup();
          }
          set({
            recordingMode: null,
            pendingStream: null,
            compositorCleanup: null,
          });
        };

        // User wants to retry (non-Safari) or user cancelled (Safari)
        if ((shouldRetry && !isSafari) || (isSafari && !shouldRetry)) {
          cancelRecording();
          return;
        }
      }

      // Store the stream and start countdown
      set({ pendingStream: stream, recordingMode: mode, countdown: 3 });

      const intervalId = window.setInterval(() => {
        const { countdown } = get();
        if (countdown === null) {
          return;
        }

        if (countdown > 1) {
          set({ countdown: countdown - 1 });
        } else {
          // Countdown finished, start recording
          const state = get();
          if (state.countdownIntervalId !== null) {
            clearInterval(state.countdownIntervalId);
          }
          set({ countdown: null, countdownIntervalId: null });
          get().startRecording();
        }
      }, 1000);

      set({ countdownIntervalId: intervalId });
    } catch (error) {
      console.error('Failed to get media permissions:', error);
      set({
        recordingMode: null,
        countdown: null,
        pendingStream: null,
      });
      throw error;
    }
  },

  cancelCountdown: () => {
    const { countdownIntervalId, pendingStream, compositorCleanup } = get();
    if (countdownIntervalId !== null) {
      clearInterval(countdownIntervalId);
    }
    // Stop pending stream tracks
    if (pendingStream) {
      pendingStream.getTracks().forEach(track => track.stop());
    }
    // Cleanup compositor if used
    if (compositorCleanup) {
      compositorCleanup();
    }
    set({
      countdown: null,
      recordingMode: null,
      countdownIntervalId: null,
      pendingStream: null,
      compositorCleanup: null,
    });
  },

  startRecording: () => {
    const { pendingStream } = get();

    if (!pendingStream) {
      console.error('No pending stream available');
      return;
    }

    try {
      const stream = pendingStream;

      // Check if MediaRecorder supports VP9
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 5000000, // 5 Mbps
      });

      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
          set({ chunks: [...get().chunks, event.data] });
        }
      };

      mediaRecorder.start();

      set({
        isRecording: true,
        isPaused: false,
        mediaRecorder,
        chunks,
        duration: 0,
        pendingStream: null,
      });

      // Update duration every second
      const durationIntervalId = window.setInterval(() => {
        if (!get().isRecording) {
          return;
        }
        set((state) => ({ duration: state.duration + 1 }));
      }, 1000);

      set({ durationIntervalId });

      // Handle stream ending (e.g., user stops sharing from browser UI)
      stream.getTracks().forEach(track => {
        track.onended = () => {
          if (get().isRecording) {
            get().stopRecording();
          }
        };
      });

    } catch (error) {
      console.error('Failed to start recording:', error);

      // Reset state on error
      set({
        isRecording: false,
        recordingMode: null,
        mediaRecorder: null,
        chunks: [],
      });

      throw error;
    }
  },

  stopRecording: async () => {
    return new Promise((resolve, reject) => {
      const { mediaRecorder, chunks, durationIntervalId, compositorCleanup } = get();

      if (!mediaRecorder) {
        reject(new Error('No active recording'));
        return;
      }

      // Clear duration interval
      if (durationIntervalId !== null) {
        clearInterval(durationIntervalId);
      }

      // Cleanup compositor if used
      if (compositorCleanup) {
        compositorCleanup();
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: mediaRecorder.mimeType });

        try {
          // Convert blob to buffer for IPC
          const arrayBuffer = await blob.arrayBuffer();
          const buffer = new Uint8Array(arrayBuffer);

          // Save to file via IPC (or download in browser)
          let filePath: string;

          if (window.electron) {
            // Electron: Save via IPC
            filePath = await window.electron.invoke('save-recording', {
              buffer: Array.from(buffer),
              filename: `recording-${Date.now()}.webm`,
            });

            // User cancelled save dialog
            if (!filePath) {
              // Reset state
              set({
                isRecording: false,
                isPaused: false,
                mediaRecorder: null,
                chunks: [],
                duration: 0,
                recordingMode: null,
                durationIntervalId: null,
                compositorCleanup: null,
              });
              reject(new Error('Save cancelled by user'));
              return;
            }
          } else {
            // Browser: Download file
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `recording-${Date.now()}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            filePath = a.download;
          }

          // Reset state
          set({
            isRecording: false,
            isPaused: false,
            mediaRecorder: null,
            chunks: [],
            duration: 0,
            recordingMode: null,
            durationIntervalId: null,
            compositorCleanup: null,
          });

          resolve(filePath);
        } catch (error) {
          console.error('Failed to save recording:', error);
          reject(error);
        }
      };

      mediaRecorder.stop();

      // Stop all tracks
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    });
  },

  pauseRecording: () => {
    const { mediaRecorder, durationIntervalId } = get();
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.pause();
      if (durationIntervalId !== null) {
        clearInterval(durationIntervalId);
        set({ durationIntervalId: null });
      }
      set({ isPaused: true });
    }
  },

  resumeRecording: () => {
    const { mediaRecorder } = get();
    if (mediaRecorder && mediaRecorder.state === 'paused') {
      mediaRecorder.resume();

      // Resume duration counter
      const durationIntervalId = window.setInterval(() => {
        if (!get().isRecording || get().isPaused) {
          return;
        }
        set((state) => ({ duration: state.duration + 1 }));
      }, 1000);

      set({ isPaused: false, durationIntervalId });
    }
  },

  reset: () => {
    const { countdownIntervalId, durationIntervalId, mediaRecorder, compositorCleanup } = get();

    // Clean up intervals
    if (countdownIntervalId !== null) {
      clearInterval(countdownIntervalId);
    }
    if (durationIntervalId !== null) {
      clearInterval(durationIntervalId);
    }

    // Cleanup compositor if used
    if (compositorCleanup) {
      compositorCleanup();
    }

    // Stop media recorder if active
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }

    set(initialState);
  },
}));
