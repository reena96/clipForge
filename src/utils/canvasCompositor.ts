/**
 * Canvas Compositor for Picture-in-Picture Recording
 *
 * Composites screen and webcam streams into a single stream
 * with the webcam rendered as a small overlay in the corner.
 */

import { COLORS } from '@/constants/theme';

interface CompositeOptions {
  screenStream: MediaStream;
  webcamStream: MediaStream;
  webcamPosition?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  webcamSize?: { width: number; height: number };
}

interface CompositeResult {
  stream: MediaStream;
  cleanup: () => void;
}

/**
 * Composites screen and webcam streams into a single MediaStream
 * @param options Configuration for the composite
 * @returns Object containing the composite stream and cleanup function
 */
export function compositeStreams(options: CompositeOptions): CompositeResult {
  const {
    screenStream,
    webcamStream,
    webcamPosition = 'bottom-right',
    webcamSize = { width: 320, height: 180 },
  } = options;

  // Create canvas for compositing
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  // Create video elements for both streams
  const screenVideo = document.createElement('video');
  screenVideo.srcObject = screenStream;
  screenVideo.autoplay = true;
  screenVideo.muted = true;
  screenVideo.playsInline = true;

  const webcamVideo = document.createElement('video');
  webcamVideo.srcObject = webcamStream;
  webcamVideo.autoplay = true;
  webcamVideo.muted = true;
  webcamVideo.playsInline = true;

  // Play both videos
  screenVideo.play().catch((err) => console.error('Screen video play error:', err));
  webcamVideo.play().catch((err) => console.error('Webcam video play error:', err));

  // Calculate webcam position
  const padding = 20;
  const borderRadius = 8;
  const borderWidth = 3;
  const borderColor = COLORS.primary;

  const webcamX = webcamPosition.includes('right')
    ? canvas.width - webcamSize.width - padding
    : padding;
  const webcamY = webcamPosition.includes('bottom')
    ? canvas.height - webcamSize.height - padding
    : padding;

  // Animation frame ID for cleanup
  let animationFrameId: number | null = null;

  // Render loop
  const render = () => {
    // Draw screen (full canvas)
    ctx.drawImage(screenVideo, 0, 0, canvas.width, canvas.height);

    // Draw webcam overlay with rounded corners
    ctx.save();

    // Create rounded rectangle path for clipping
    ctx.beginPath();
    ctx.roundRect(webcamX, webcamY, webcamSize.width, webcamSize.height, borderRadius);
    ctx.clip();

    // Draw webcam video
    ctx.drawImage(webcamVideo, webcamX, webcamY, webcamSize.width, webcamSize.height);

    ctx.restore();

    // Draw border around webcam
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.beginPath();
    ctx.roundRect(webcamX, webcamY, webcamSize.width, webcamSize.height, borderRadius);
    ctx.stroke();

    animationFrameId = requestAnimationFrame(render);
  };

  render();

  // Capture stream from canvas at 30 fps
  const compositeStream = canvas.captureStream(30);

  // Add audio from screen stream
  const audioTracks = screenStream.getAudioTracks();

  if (audioTracks.length > 0) {
    audioTracks.forEach(track => {
      // Ensure track is enabled
      track.enabled = true;
      compositeStream.addTrack(track);
    });
  }

  // Cleanup function
  const cleanup = () => {
    // Stop animation
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    // Stop and remove video elements
    screenVideo.pause();
    screenVideo.srcObject = null;
    webcamVideo.pause();
    webcamVideo.srcObject = null;

    // Stop composite stream tracks
    compositeStream.getTracks().forEach(track => track.stop());
  };

  return {
    stream: compositeStream,
    cleanup,
  };
}

/**
 * Helper to check if roundRect is supported (Safari fallback)
 */
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) {
    this.moveTo(x + radius, y);
    this.lineTo(x + width - radius, y);
    this.quadraticCurveTo(x + width, y, x + width, y + radius);
    this.lineTo(x + width, y + height - radius);
    this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    this.lineTo(x + radius, y + height);
    this.quadraticCurveTo(x, y + height, x, y + height - radius);
    this.lineTo(x, y + radius);
    this.quadraticCurveTo(x, y, x + radius, y);
    this.closePath();
    return this;
  };
}
