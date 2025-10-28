import { useState } from 'react';
import { useRecordingStore } from '@/store/recordingStore';
import styles from './RecordingControls.module.css';

type RecordingMode = 'screen' | 'webcam' | 'pip';
type AudioSource = 'none' | 'microphone' | 'system' | 'both';

export function RecordingControls() {
  const [selectedMode, setSelectedMode] = useState<RecordingMode>('screen');
  const [audioSource, setAudioSource] = useState<AudioSource>('system');
  const { isRecording, countdown, duration, isPaused } = useRecordingStore();
  const { requestPermissionsAndStartCountdown, stopRecording, cancelCountdown, pauseRecording, resumeRecording } = useRecordingStore();

  const handleStartRecording = async () => {
    try {
      await requestPermissionsAndStartCountdown(selectedMode, audioSource);
    } catch (error) {
      console.error('Failed to start recording:', error);
      // User likely denied permission or closed dialog, no need to show error
    }
  };

  const handleStopRecording = async () => {
    try {
      const filePath = await stopRecording();
      console.log('Recording saved to:', filePath);
      // TODO: Show toast with quick actions (Task 5)
    } catch (error) {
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
          </div>
        </div>
      )}

      <div className={styles.recordButtonContainer}>
        {countdown !== null && (
          <button onClick={cancelCountdown} className={styles.cancelCountdownButton}>
            Cancel
          </button>
        )}
        <button
          onClick={isRecording ? handleStopRecording : countdown !== null ? cancelCountdown : handleStartRecording}
          className={`${styles.recordButton} ${isRecording ? styles.recording : ''} ${countdown !== null ? styles.countdown : ''}`}
          aria-label={isRecording ? 'Stop and save recording' : countdown !== null ? 'Cancel countdown' : 'Start recording'}
          title={isRecording ? 'Stop and save recording' : countdown !== null ? 'Cancel countdown' : 'Start recording'}
          disabled={countdown !== null}
        >
          {countdown !== null ? (
            <span key={countdown} className={styles.countdownNumber}>{countdown}</span>
          ) : isRecording ? '⏹' : '⏺'}
        </button>
      </div>
    </div>
  );
}
