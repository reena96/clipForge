import { useEffect, useRef } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { COLORS, SPACING } from '@/constants/theme';
import styles from './TimelineCanvas.module.css';

/**
 * TimelineCanvas Component
 *
 * Renders the timeline visualization using HTML5 Canvas for optimal performance.
 * Displays tracks, clips, playhead, and timeline grid.
 *
 * Features:
 * - 60fps canvas rendering
 * - Two tracks (main + overlay)
 * - Visual playhead indicator
 * - Click-to-scrub functionality
 */
export function TimelineCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { clips, playhead, zoom } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);

  // Render timeline canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match container
    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = (SPACING.timelineTrackHeight * 2) * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${SPACING.timelineTrackHeight * 2}px`;

    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = SPACING.timelineTrackHeight * 2;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw tracks
    drawTracks(ctx, width, height);

    // Draw clips
    clips.forEach((clip) => {
      drawClip(ctx, clip, zoom);
    });

    // Draw playhead
    drawPlayhead(ctx, playhead, zoom, height);
  }, [clips, playhead, zoom]);

  /**
   * Draw timeline tracks
   */
  const drawTracks = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Main track
    ctx.fillStyle = COLORS.trackBackground;
    ctx.fillRect(0, 0, width, SPACING.timelineTrackHeight);

    // Overlay track
    ctx.fillRect(0, SPACING.timelineTrackHeight, width, SPACING.timelineTrackHeight);

    // Track borders
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, width, SPACING.timelineTrackHeight);
    ctx.strokeRect(0, SPACING.timelineTrackHeight, width, SPACING.timelineTrackHeight);

    // Grid lines (every 5 seconds)
    ctx.strokeStyle = COLORS.timelineGrid;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);

    for (let time = 5; time * zoom < width; time += 5) {
      const x = time * zoom;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    ctx.setLineDash([]); // Reset dash
  };

  /**
   * Draw a clip on the timeline
   */
  const drawClip = (ctx: CanvasRenderingContext2D, clip: any, zoom: number) => {
    const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
    const x = clip.startTime * zoom;
    const width = effectiveDuration * zoom;
    const y = clip.trackId === 'main' ? 0 : SPACING.timelineTrackHeight;
    const height = SPACING.timelineTrackHeight - 8; // 4px padding top/bottom

    // Clip background
    ctx.fillStyle = COLORS.primary + '33'; // 20% opacity
    ctx.fillRect(x, y + 4, width, height);

    // Clip border
    ctx.strokeStyle = COLORS.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y + 4, width, height);

    // Clip label
    ctx.fillStyle = COLORS.textPrimary;
    ctx.font = '13px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      clip.mediaId.substring(0, 15),
      x + SPACING.clipPadding,
      y + SPACING.timelineTrackHeight / 2
    );
  };

  /**
   * Draw playhead indicator
   */
  const drawPlayhead = (
    ctx: CanvasRenderingContext2D,
    playhead: number,
    zoom: number,
    height: number
  ) => {
    const x = playhead * zoom;

    // Playhead line
    ctx.fillStyle = COLORS.playhead;
    ctx.fillRect(x - 1, 0, 2, height);

    // Playhead handle (triangle at top)
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 6, 12);
    ctx.lineTo(x + 6, 12);
    ctx.closePath();
    ctx.fillStyle = COLORS.playhead;
    ctx.fill();
  };

  /**
   * Handle canvas click - scrub playhead to clicked position
   */
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = x / zoom;

    setPlayhead(time);
  };

  return (
    <div ref={containerRef} className={styles.container}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onClick={handleCanvasClick}
      />
    </div>
  );
}
