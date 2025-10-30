import { createPortal } from 'react-dom';
import styles from './PermissionErrorDialog.module.css';

interface PermissionErrorDialogProps {
  mode: 'screen' | 'webcam' | 'pip';
  onClose: () => void;
}

export function PermissionErrorDialog({ mode, onClose }: PermissionErrorDialogProps) {
  const isMac = navigator.platform.toLowerCase().includes('mac');

  const getPermissionInstructions = () => {
    if (!isMac) {
      return {
        title: 'Permission Required',
        steps: [
          'ClipForge needs access to your screen and/or camera to record.',
          'Please grant the required permissions when prompted by your browser or operating system.',
        ],
      };
    }

    // macOS-specific instructions
    switch (mode) {
      case 'screen':
        return {
          title: 'Screen Recording Permission Required',
          steps: [
            'Open System Preferences (System Settings on macOS 13+)',
            'Go to Security & Privacy → Privacy',
            'Select "Screen Recording" from the left sidebar',
            'Check the box next to ClipForge to enable screen recording',
            'Restart ClipForge for changes to take effect',
          ],
        };
      case 'webcam':
        return {
          title: 'Camera Permission Required',
          steps: [
            'Open System Preferences (System Settings on macOS 13+)',
            'Go to Security & Privacy → Privacy',
            'Select "Camera" from the left sidebar',
            'Check the box next to ClipForge to enable camera access',
            'You may also need to enable "Microphone" for audio recording',
          ],
        };
      case 'pip':
        return {
          title: 'Screen Recording & Camera Permission Required',
          steps: [
            'Open System Preferences (System Settings on macOS 13+)',
            'Go to Security & Privacy → Privacy',
            'Select "Screen Recording" and check the box next to ClipForge',
            'Select "Camera" and check the box next to ClipForge',
            'Select "Microphone" and check the box next to ClipForge (for audio)',
            'Restart ClipForge for changes to take effect',
          ],
        };
    }
  };

  const instructions = getPermissionInstructions();

  const dialogContent = (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>{instructions.title}</h2>
        </div>

        <div className={styles.content}>
          <div className={styles.icon}>🔒</div>

          <p className={styles.message}>
            ClipForge needs permission to access your {mode === 'screen' ? 'screen' : mode === 'webcam' ? 'camera' : 'screen and camera'}.
          </p>

          <div className={styles.steps}>
            <p className={styles.stepsTitle}>To grant permission:</p>
            <ol className={styles.stepsList}>
              {instructions.steps.map((step, index) => (
                <li key={index} className={styles.step}>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {isMac && (
            <div className={styles.hint}>
              <strong>Tip:</strong> You may need to quit and reopen ClipForge after changing permissions.
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <button className={styles.closeButton} onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(dialogContent, document.body);
}
