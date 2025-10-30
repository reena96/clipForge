import { useState } from 'react';
import { useProjectStore, Project } from '@/store/projectStore';
import { NewProjectDialog } from './NewProjectDialog';
import styles from './WelcomeScreen.module.css';

export function WelcomeScreen() {
  const { projects, createProject, openProject, deleteProject } = useProjectStore();
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);

  const handleCreateProject = (name: string, width: number, height: number, frameRate: number) => {
    createProject(name, width, height, frameRate);
  };

  const handleDeleteProject = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this project? This cannot be undone.')) {
      deleteProject(projectId);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Welcome to ClipForge</h1>
          <p className={styles.subtitle}>Create or open a project to get started</p>
        </div>

        <div className={styles.actions}>
          <button className={styles.newProjectButton} onClick={() => setShowNewProjectDialog(true)}>
            <span className={styles.buttonIcon}>+</span>
            <span className={styles.buttonText}>New Project</span>
          </button>
        </div>

        {projects.length > 0 && (
          <div className={styles.projectsSection}>
            <h2 className={styles.sectionTitle}>Recent Projects</h2>
            <div className={styles.projectGrid}>
              {projects
                .sort((a, b) => b.modifiedAt - a.modifiedAt)
                .map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpen={() => openProject(project.id)}
                    onDelete={(e) => handleDeleteProject(project.id, e)}
                    formatDate={formatDate}
                  />
                ))}
            </div>
          </div>
        )}

        {projects.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🎬</div>
            <p className={styles.emptyText}>No projects yet</p>
            <p className={styles.emptySubtext}>Create your first project to start editing</p>
          </div>
        )}
      </div>

      {showNewProjectDialog && (
        <NewProjectDialog
          onClose={() => setShowNewProjectDialog(false)}
          onCreate={handleCreateProject}
        />
      )}
    </div>
  );
}

interface ProjectCardProps {
  project: Project;
  onOpen: () => void;
  onDelete: (e: React.MouseEvent) => void;
  formatDate: (timestamp: number) => string;
}

function ProjectCard({ project, onOpen, onDelete, formatDate }: ProjectCardProps) {
  return (
    <div className={styles.projectCard} onClick={onOpen}>
      <div className={styles.projectThumbnail}>
        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.name} />
        ) : (
          <div className={styles.placeholderThumbnail}>
            <span className={styles.placeholderIcon}>🎥</span>
          </div>
        )}
      </div>
      <div className={styles.projectInfo}>
        <h3 className={styles.projectName}>{project.name}</h3>
        <div className={styles.projectMeta}>
          <span className={styles.projectResolution}>
            {project.width} × {project.height}
          </span>
          <span className={styles.projectDot}>•</span>
          <span className={styles.projectFrameRate}>{project.frameRate} fps</span>
        </div>
        <p className={styles.projectDate}>Modified {formatDate(project.modifiedAt)}</p>
      </div>
      <button
        className={styles.deleteButton}
        onClick={onDelete}
        title="Delete project"
        aria-label="Delete project"
      >
        ×
      </button>
    </div>
  );
}
