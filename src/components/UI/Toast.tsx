import { useEffect } from 'react';
import styles from './Toast.module.css';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastProps {
  message: string;
  actions?: ToastAction[];
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, actions, onClose, duration = 10000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={styles.toast}>
      <p className={styles.message}>{message}</p>
      {actions && actions.length > 0 && (
        <div className={styles.actions}>
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={() => {
                action.onClick();
                onClose();
              }}
              className={styles.actionButton}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
      <button onClick={onClose} className={styles.closeButton} aria-label="Close">
        ✕
      </button>
    </div>
  );
}
