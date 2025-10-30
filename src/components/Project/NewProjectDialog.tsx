import { useState } from 'react';
import styles from './NewProjectDialog.module.css';

interface NewProjectDialogProps {
  onClose: () => void;
  onCreate: (name: string, width: number, height: number, frameRate: number) => void;
}

const PRESETS = [
  { name: 'HD 1080p', width: 1920, height: 1080, description: 'Full HD' },
  { name: '4K UHD', width: 3840, height: 2160, description: 'Ultra HD' },
  { name: 'HD 720p', width: 1280, height: 720, description: 'HD Ready' },
  { name: 'Vertical (9:16)', width: 1080, height: 1920, description: 'For social media' },
  { name: 'Square (1:1)', width: 1080, height: 1080, description: 'Instagram' },
];

const FRAME_RATES = [24, 25, 30, 60];

export function NewProjectDialog({ onClose, onCreate }: NewProjectDialogProps) {
  const [projectName, setProjectName] = useState('Untitled Project');
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [frameRate, setFrameRate] = useState(30);

  const handleCreate = () => {
    const preset = PRESETS[selectedPreset];
    onCreate(projectName, preset.width, preset.height, frameRate);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && projectName.trim()) {
      handleCreate();
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.dialog}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <h2 className={styles.title}>Create New Project</h2>

        <div className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="project-name" className={styles.label}>
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              className={styles.input}
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Enter project name"
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Resolution Preset</label>
            <div className={styles.presets}>
              {PRESETS.map((preset, index) => (
                <button
                  key={preset.name}
                  className={`${styles.presetCard} ${
                    selectedPreset === index ? styles.selected : ''
                  }`}
                  onClick={() => setSelectedPreset(index)}
                >
                  <div className={styles.presetName}>{preset.name}</div>
                  <div className={styles.presetDescription}>{preset.description}</div>
                  <div className={styles.presetSpecs}>
                    {preset.width} × {preset.height}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="frame-rate" className={styles.label}>
              Frame Rate
            </label>
            <select
              id="frame-rate"
              className={styles.select}
              value={frameRate}
              onChange={(e) => setFrameRate(Number(e.target.value))}
            >
              {FRAME_RATES.map((rate) => (
                <option key={rate} value={rate}>
                  {rate} fps
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.actions}>
          <button className={styles.cancelButton} onClick={onClose}>
            Cancel
          </button>
          <button
            className={styles.createButton}
            onClick={handleCreate}
            disabled={!projectName.trim()}
          >
            Create Project
          </button>
        </div>
      </div>
    </div>
  );
}
