import { useState, useRef, useEffect } from 'react';
import styles from './ResizableDivider.module.css';

interface ResizableDividerProps {
  onResize: (videoHeight: number) => void;
  minVideoHeight: number;
  maxVideoHeight: number;
}

export function ResizableDivider({
  onResize,
  minVideoHeight,
  maxVideoHeight,
}: ResizableDividerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dividerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate new video height based on mouse Y position
      const containerTop = dividerRef.current?.parentElement?.getBoundingClientRect().top || 0;
      const newHeight = e.clientY - containerTop;

      // Constrain within min/max bounds
      const constrainedHeight = Math.max(
        minVideoHeight,
        Math.min(maxVideoHeight, newHeight)
      );

      onResize(constrainedHeight);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    // Prevent text selection while dragging
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'ns-resize';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isDragging, minVideoHeight, maxVideoHeight, onResize]);

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  return (
    <div
      ref={dividerRef}
      className={`${styles.divider} ${isDragging ? styles.dragging : ''}`}
      onMouseDown={handleMouseDown}
      role="separator"
      aria-orientation="horizontal"
      aria-label="Resize video and timeline panels"
    >
      <div className={styles.handle}>
        <div className={styles.handleBar} />
      </div>
    </div>
  );
}
