import { useState } from 'react';
import { useRecordingStore } from '@/store/recordingStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import { useTimelineStore } from '@/store/timelineStore';
import { PermissionErrorDialog } from './PermissionErrorDialog';
import styles from './RecordingControls.module.css';

type RecordingMode = 'screen' | 'webcam' | 'pip';
type AudioSource = 'none' | 'microphone' | 'system' | 'both';

export function RecordingControls() {
  const [selectedMode, setSelectedMode] = useState<RecordingMode>('screen');
  const [audioSource, setAudioSource] = useState<AudioSource>('system');
  const [showPermissionError, setShowPermissionError] = useState(false);
  const [permissionErrorMode, setPermissionErrorMode] = useState<RecordingMode>('screen');
  const { isRecording, countdown, duration, isPaused } = useRecordingStore();
  const { requestPermissionsAndStartCountdown, stopRecording, cancelCountdown, pauseRecording, resumeRecording } = useRecordingStore();
  const { importMedia } = useMediaLibraryStore();
  const { addClip, history } = useTimelineStore();

  const handleStartRecording = async () => {
    try {
      await requestPermissionsAndStartCountdown(selectedMode, audioSource);
    } catch (error) {
      console.error('Failed to start recording:', error);

      // Only show our custom dialog if permission is blocked at system level
      // (not if user just clicked "Don't Allow" in the native dialog)
      const errorMessage = (error as Error).message || '';
      const isSystemBlock = errorMessage.includes('Permission denied by system') ||
                           errorMessage.includes('Permission denied') ||
                           errorMessage.includes('not allowed');

      if (isSystemBlock) {
        // Permission blocked in System Settings - show help dialog
        setPermissionErrorMode(selectedMode);
        setShowPermissionError(true);
      }
      // Otherwise, user just denied in native dialog - respect that silently
    }
  };

  const handleStopRecording = async () => {
    try {
      const filePath = await stopRecording();
      console.log('Recording saved to:', filePath);

      // Import the recording to media library
      console.log('Importing recording to media library...');
      await importMedia([filePath]);

      // Find the newly imported media item by file path
      // Media items are identified by generated IDs, so we need to find by path
      const { items } = useMediaLibraryStore.getState();
      const mediaItem = items.find((item) => item.path === filePath);

      if (!mediaItem) {
        console.error('Failed to find imported media item with path:', filePath);
        console.error('Available items:', items.map(i => ({ id: i.id, path: i.path })));
        alert('Recording saved but could not be added to timeline. Please drag it from the media library.');
        return;
      }

      console.log('Found media item:', mediaItem.id);

      // Add clip to timeline at current playhead position
      const playhead = history.present.playhead;
      const newClip = {
        id: `clip-${Date.now()}`,
        mediaId: mediaItem.id,
        trackId: 'main' as const,
        startTime: playhead,
        duration: mediaItem.duration,
        trimStart: 0,
        trimEnd: 0,
      };

      addClip(newClip);
      console.log('Recording added to timeline at', playhead, 'seconds');

      // Show success message
      alert(`Recording saved and added to timeline at ${formatTime(playhead)}!`);
    } catch (error) {
      const errorMessage = (error as Error).message || '';

      // Don't show error if user cancelled the save dialog
      if (errorMessage.includes('cancelled by user')) {
        console.log('Recording save cancelled by user');
        return;
      }

      console.error('Failed to stop recording:', error);
      alert('Failed to save recording. Please try again.');
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Helper functions for future use
  /* Commented out until needed to avoid TS errors
  const getModeLabel = (mode: RecordingMode) => {
    switch (mode) {
      case 'screen': return '🖥 Screen';
      case 'webcam': return '📹 Webcam';
      case 'pip': return '🎬 Screen + Webcam';
    }
  };

  const getAudioLabel = (source: AudioSource) => {
    switch (source) {
      case 'system': return '🔊 System Audio';
      case 'microphone': return '🎤 Microphone';
      case 'both': return '🔊🎤 System + Mic';
      case 'none': return '🔇 No Audio';
    }
  };
  */

  return (
    <div className={styles.container}>
      {!isRecording && (
        <div className={styles.controls}>
          <div className={styles.controlGroup}>
            <label className={styles.label}>Source:</label>
            <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value as RecordingMode)}
              className={styles.select}
            >
              <option value="screen">🖥 Screen</option>
              <option value="webcam">📹 Webcam</option>
              <option value="pip">🎬 Screen + Webcam</option>
            </select>
          </div>

          <div className={styles.controlGroup}>
            <label className={styles.label}>Audio:</label>
            <select
              value={audioSource}
              onChange={(e) => setAudioSource(e.target.value as AudioSource)}
              className={styles.select}
            >
              <option value="system">🔊 System Audio</option>
              <option value="microphone">🎤 Microphone</option>
              <option value="both">🔊🎤 System + Mic</option>
              <option value="none">🔇 No Audio</option>
            </select>
          </div>
        </div>
      )}

      {isRecording && (
        <div className={styles.recordingInfo}>
          <div className={styles.durationDisplay}>
            <span className={styles.recordingLabel}>Recording:</span>
            <span className={styles.durationTime}>{formatDuration(duration)}</span>
          </div>
          <div className={styles.recordingActions}>
            <button
              onClick={isPaused ? resumeRecording : pauseRecording}
              className={styles.pauseButton}
              aria-label={isPaused ? 'Resume recording' : 'Pause recording'}
            >
              {isPaused ? '▶' : '⏸'}
            </button>
            <button
              onClick={handleStopRecording}
              className={`${styles.recordButton} ${styles.recording}`}
              aria-label="Stop and save recording"
              title="Stop and save recording"
            >
              ⏹
            </button>
          </div>
        </div>
      )}

      {!isRecording && (
        <div className={styles.recordButtonContainer}>
          {countdown !== null && (
            <button onClick={cancelCountdown} className={styles.cancelCountdownButton}>
              Cancel
            </button>
          )}
          <button
            onClick={countdown !== null ? cancelCountdown : handleStartRecording}
            className={`${styles.recordButton} ${countdown !== null ? styles.countdown : ''}`}
            aria-label={countdown !== null ? 'Cancel countdown' : 'Start recording'}
            title={countdown !== null ? 'Cancel countdown' : 'Start recording'}
            disabled={countdown !== null}
          >
            {countdown !== null ? (
              <span key={countdown} className={styles.countdownNumber}>{countdown}</span>
            ) : '⏺'}
          </button>
        </div>
      )}

      {/* Permission Error Dialog */}
      {showPermissionError && (
        <PermissionErrorDialog
          mode={permissionErrorMode}
          onClose={() => setShowPermissionError(false)}
        />
      )}
    </div>
  );
}
