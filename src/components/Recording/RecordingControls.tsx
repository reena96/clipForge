import { useState } from 'react';
import { useRecordingStore } from '@/store/recordingStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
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

      // Show success message
      alert('Recording saved and added to Media Library! Drag it to the timeline to use it.');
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
      {/* Left side - Source and Audio controls (only when not recording) */}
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

      {/* Spacer to push recording controls to the right */}
      <div className={styles.spacer}></div>

      {/* Right side - Recording controls (always visible, fixed position) */}
      <div className={styles.recordingControls}>
        {/* Timer (only visible when recording) */}
        {isRecording && (
          <div className={styles.timer}>
            {formatDuration(duration)}
          </div>
        )}

        {/* Pause button (only visible when recording) */}
        {isRecording && (
          <button
            onClick={isPaused ? resumeRecording : pauseRecording}
            className={styles.pauseButton}
            aria-label={isPaused ? 'Resume recording' : 'Pause recording'}
          >
            {isPaused ? '▶' : '⏸'}
          </button>
        )}

        {/* Record/Stop button (always visible in same position) */}
        <button
          onClick={isRecording ? handleStopRecording : (countdown !== null ? cancelCountdown : handleStartRecording)}
          className={`${styles.recordButton} ${isRecording ? styles.recording : ''} ${countdown !== null ? styles.countdown : ''}`}
          aria-label={isRecording ? 'Stop and save recording' : (countdown !== null ? 'Cancel countdown' : 'Start recording')}
          title={isRecording ? 'Stop and save recording' : (countdown !== null ? 'Cancel countdown' : 'Start recording')}
          disabled={countdown !== null && !isRecording}
        >
          {countdown !== null && !isRecording ? (
            <span key={countdown} className={styles.countdownNumber}>{countdown}</span>
          ) : isRecording ? '⏹' : '⏺'}
        </button>

        {/* Cancel countdown button (only during countdown) */}
        {countdown !== null && !isRecording && (
          <button onClick={cancelCountdown} className={styles.cancelButton}>
            Cancel
          </button>
        )}
      </div>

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
