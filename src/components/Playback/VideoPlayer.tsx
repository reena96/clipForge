import { useRef, useEffect, useState } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { usePlaybackStore } from '@/store/playbackStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import { clipContainsTime } from '@/utils/timelineUtils';
import styles from './VideoPlayer.module.css';

export function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSource, setVideoSource] = useState<string>('');
  const animationFrameRef = useRef<number>();
  const lastPlayheadRef = useRef<number>(0);
  const isScrubbing = useRef<boolean>(false);

  const { playhead, clips } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);
  const getItemById = useMediaLibraryStore((state) => state.getItemById);

  const { isPlaying, playbackSpeed } = usePlaybackStore();
  const pause = usePlaybackStore((state) => state.pause);

  // Find active clip at current playhead
  const getActiveClip = (time: number) => {
    const matchingClips = clips.filter((clip) => clipContainsTime(clip, time));
    return matchingClips.length > 0
      ? matchingClips.reduce((latest, current) =>
          current.startTime > latest.startTime ? current : latest
        )
      : null;
  };

  // Update video source when playhead moves to different clip
  useEffect(() => {
    const activeClip = getActiveClip(playhead);

    if (!activeClip) {
      // Playhead is outside any clip - clear video to show black
      if (videoSource !== '') {
        setVideoSource('');
      }
      // Auto-pause if playing and no clip under playhead
      if (isPlaying) {
        pause();
      }
      return;
    }

    let newSource = '';
    if (activeClip.mediaId.startsWith('http')) {
      newSource = activeClip.mediaId;
    } else {
      const mediaItem = getItemById(activeClip.mediaId);
      if (mediaItem) {
        newSource = `file://${mediaItem.path}`;
      }
    }

    if (newSource !== videoSource) {
      setVideoSource(newSource);
    }
  }, [playhead, clips, getItemById, videoSource, isPlaying, pause]);

  // Detect manual playhead changes (scrubbing)
  useEffect(() => {
    // If playhead changed and we didn't cause it, it's a user scrub
    if (Math.abs(playhead - lastPlayheadRef.current) > 0.1) {
      isScrubbing.current = true;

      // Update video time immediately when user scrubs
      const video = videoRef.current;
      if (video) {
        const activeClip = getActiveClip(playhead);
        if (activeClip) {
          const timeIntoClip = playhead - activeClip.startTime;
          const videoTime = activeClip.trimStart + timeIntoClip;
          video.currentTime = videoTime;
        }
      }

      // Clear scrubbing flag after a short delay
      setTimeout(() => {
        isScrubbing.current = false;
      }, 100);
    }
  }, [playhead]);

  // Sync video.currentTime when playhead changes externally (both playing and paused)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Update video time to match playhead
    const activeClip = getActiveClip(playhead);
    if (activeClip) {
      const timeIntoClip = playhead - activeClip.startTime;
      const videoTime = activeClip.trimStart + timeIntoClip;

      // Only update if significantly different (avoid feedback loop)
      if (Math.abs(video.currentTime - videoTime) > 0.1) {
        video.currentTime = videoTime;
      }
    }
  }, [playhead, clips]);

  // Playback loop - update playhead from video time
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    let lastTime = performance.now();

    const tick = () => {
      // Don't update playhead if user is scrubbing
      if (isScrubbing.current) {
        animationFrameRef.current = requestAnimationFrame(tick);
        return;
      }

      const activeClip = getActiveClip(playhead);

      if (activeClip) {
        // Update playhead based on video playback
        const videoTime = video.currentTime;
        const timeIntoClip = videoTime - activeClip.trimStart;
        const newPlayhead = activeClip.startTime + timeIntoClip;

        // Check if clip ended
        const effectiveDuration = activeClip.duration - activeClip.trimStart - activeClip.trimEnd;
        if (timeIntoClip >= effectiveDuration) {
          // Move to next clip or pause
          const nextClip = clips
            .filter(c => c.trackId === activeClip.trackId)
            .filter(c => c.startTime > activeClip.startTime)
            .sort((a, b) => a.startTime - b.startTime)[0];

          if (nextClip) {
            setPlayhead(nextClip.startTime);
          } else {
            pause();
            return;
          }
        } else {
          setPlayhead(newPlayhead);
          lastPlayheadRef.current = newPlayhead;
        }
      }

      animationFrameRef.current = requestAnimationFrame(tick);
    };

    animationFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, playhead, clips, setPlayhead, pause]);

  // Sync play/pause state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play().catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Failed to play video:', err);
          pause();
        }
      });
    } else {
      video.pause();
    }
  }, [isPlaying, videoSource, pause]);

  // Sync playback speed
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  return (
    <div className={styles.container}>
      <video
        ref={videoRef}
        className={styles.video}
        src={videoSource || undefined}
        preload="auto"
      >
        Your browser does not support the video tag.
      </video>
      {!isPlaying && (
        <div className={styles.placeholder}>
          <div className={styles.placeholderIcon}>▶</div>
          <div className={styles.placeholderText}>Press Space to play</div>
        </div>
      )}
    </div>
  );
}
