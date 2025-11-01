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
  const { clips, playhead, zoom, duration } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);

  /**
   * Draw time ruler at the top with timestamps
   */
  const drawTimeRuler = (ctx: CanvasRenderingContext2D, width: number, height: number, zoom: number) => {
    // Ruler background
    ctx.fillStyle = COLORS.timelineRuler;
    ctx.fillRect(0, 0, width, height);

    // Border at bottom of ruler
    ctx.strokeStyle = COLORS.trackBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(width, height);
    ctx.stroke();

    // Draw tick marks and timestamps every 5 seconds
    ctx.fillStyle = COLORS.textSecondary;
    ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let time = 0; time * zoom < width; time += 5) {
      const x = time * zoom;

      // Major tick mark (full height)
      ctx.strokeStyle = COLORS.timelineGrid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, height - 10);
      ctx.lineTo(x, height);
      ctx.stroke();

      // Timestamp label
      const minutes = Math.floor(time / 60);
      const seconds = time % 60;
      const label = `${minutes}:${seconds.toString().padStart(2, '0')}`;

      ctx.fillStyle = COLORS.textSecondary;
      ctx.fillText(label, x, height / 2);
    }

    // Draw minor tick marks (every second)
    ctx.globalAlpha = 0.5;
    for (let time = 1; time * zoom < width; time += 1) {
      // Skip if it's a major tick (every 5 seconds)
      if (time % 5 === 0) continue;

      const x = time * zoom;
      ctx.strokeStyle = COLORS.timelineGrid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, height - 5);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;
  };

  /**
   * Draw timeline tracks with professional FCP-style appearance
   */
  const drawTracks = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Main track background with subtle gradient
    const mainGradient = ctx.createLinearGradient(0, 0, 0, SPACING.timelineTrackHeight);
    mainGradient.addColorStop(0, COLORS.trackBackground);
    mainGradient.addColorStop(1, COLORS.surface);
    ctx.fillStyle = mainGradient;
    ctx.fillRect(0, 0, width, SPACING.timelineTrackHeight);

    // Overlay track background
    const overlayGradient = ctx.createLinearGradient(0, SPACING.timelineTrackHeight, 0, height);
    overlayGradient.addColorStop(0, COLORS.trackBackground);
    overlayGradient.addColorStop(1, COLORS.surface);
    ctx.fillStyle = overlayGradient;
    ctx.fillRect(0, SPACING.timelineTrackHeight, width, SPACING.timelineTrackHeight);

    // Track separator (between main and overlay)
    ctx.strokeStyle = COLORS.trackBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, SPACING.timelineTrackHeight);
    ctx.lineTo(width, SPACING.timelineTrackHeight);
    ctx.stroke();

    // Vertical grid lines (every second)
    ctx.strokeStyle = COLORS.timelineGrid;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;

    for (let time = 1; time * zoom < width; time += 1) {
      const x = time * zoom;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    ctx.globalAlpha = 1.0; // Reset alpha
  };

  /**
   * Draw playhead indicator with professional styling
   */
  const drawPlayhead = (
    ctx: CanvasRenderingContext2D,
    playhead: number,
    zoom: number,
    height: number
  ) => {
    const x = playhead * zoom;

    // Playhead shadow for depth
    ctx.shadowColor = COLORS.playheadShadow;
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 0;

    // Playhead line (thicker and more visible)
    ctx.fillStyle = COLORS.playhead;
    ctx.fillRect(x - 1.5, 0, 3, height);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Playhead handle (rounded rectangle at top)
    const handleWidth = 16;
    const handleHeight = 8;
    const handleRadius = 2;

    ctx.fillStyle = COLORS.playhead;

    // Draw rounded rectangle handle
    ctx.beginPath();
    ctx.moveTo(x - handleWidth / 2 + handleRadius, 0);
    ctx.lineTo(x + handleWidth / 2 - handleRadius, 0);
    ctx.quadraticCurveTo(x + handleWidth / 2, 0, x + handleWidth / 2, handleRadius);
    ctx.lineTo(x + handleWidth / 2, handleHeight - handleRadius);
    ctx.quadraticCurveTo(x + handleWidth / 2, handleHeight, x + handleWidth / 2 - handleRadius, handleHeight);
    ctx.lineTo(x - handleWidth / 2 + handleRadius, handleHeight);
    ctx.quadraticCurveTo(x - handleWidth / 2, handleHeight, x - handleWidth / 2, handleHeight - handleRadius);
    ctx.lineTo(x - handleWidth / 2, handleRadius);
    ctx.quadraticCurveTo(x - handleWidth / 2, 0, x - handleWidth / 2 + handleRadius, 0);
    ctx.closePath();
    ctx.fill();

    // White highlight on handle
    ctx.fillStyle = COLORS.white30;
    ctx.fillRect(x - handleWidth / 2 + 1, 1, handleWidth - 2, 2);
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

  // Render timeline canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate canvas width based on timeline duration and zoom level
    const dpr = window.devicePixelRatio || 1;
    const rulerHeight = 30;
    const tracksHeight = SPACING.timelineTrackHeight * 2;
    const totalHeight = rulerHeight + tracksHeight;

    // Width = duration * zoom (pixels per second)
    // Minimum width is container width to fill the view
    const rect = container.getBoundingClientRect();
    const calculatedWidth = duration * zoom;
    const width = Math.max(calculatedWidth, rect.width);

    canvas.width = width * dpr;
    canvas.height = totalHeight * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${totalHeight}px`;

    ctx.scale(dpr, dpr);

    // Clear canvas
    ctx.clearRect(0, 0, width, totalHeight);

    // Draw time ruler at top
    drawTimeRuler(ctx, width, rulerHeight, zoom);

    // Draw tracks with grid (offset by ruler height)
    ctx.save();
    ctx.translate(0, rulerHeight);
    drawTracks(ctx, width, tracksHeight);
    ctx.restore();

    // Draw playhead (on top of everything)
    drawPlayhead(ctx, playhead, zoom, totalHeight);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clips, playhead, zoom, duration]);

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
