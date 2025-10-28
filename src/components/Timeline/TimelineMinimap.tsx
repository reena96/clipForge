import { useRef, useEffect, useState } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { COLORS } from '@/constants/theme';
import styles from './TimelineMinimap.module.css';

/**
 * TimelineMinimap Component
 *
 * Provides a bird's-eye view of the entire timeline.
 * Shows all clips and the current playhead position.
 *
 * Features:
 * - Visual overview of full timeline
 * - Click to jump to position
 * - Drag playhead indicator
 * - Color-coded tracks (blue = main, green = overlay)
 */
export function TimelineMinimap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { clips, playhead, duration } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);

  // Render minimap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.offsetWidth;
    const height = 40;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);

    const totalDuration = duration || 60; // Default to 60s if no clips
    const scale = width / totalDuration;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = COLORS.surface;
    ctx.fillRect(0, 0, width, height);

    // Draw clips
    clips.forEach((clip) => {
      const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
      const x = clip.startTime * scale;
      const clipWidth = effectiveDuration * scale;
      const y = clip.trackId === 'main' ? 0 : 20;

      ctx.fillStyle = clip.trackId === 'main' ? COLORS.primary : COLORS.success;
      ctx.fillRect(x, y, clipWidth, 20);
    });

    // Draw playhead
    const playheadX = playhead * scale;
    ctx.fillStyle = COLORS.playhead;
    ctx.fillRect(playheadX - 1, 0, 2, height);

  }, [clips, playhead, duration]);

  /**
   * Handle click - jump to clicked position
   */
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const totalDuration = duration || 60;
    const time = (x / rect.width) * totalDuration;

    setPlayhead(time);
  };

  /**
   * Handle mouse down - start dragging
   */
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    handleClick(e);
  };

  /**
   * Handle mouse move - drag playhead
   */
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    handleClick(e);
  };

  /**
   * Handle mouse up - stop dragging
   */
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  /**
   * Handle mouse leave - stop dragging
   */
  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  return (
    <canvas
      ref={canvasRef}
      className={styles.minimap}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    />
  );
}
