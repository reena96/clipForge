import { useRef, useEffect, useState } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { usePlaybackStore } from '@/store/playbackStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import { debugLog } from '@/utils/debug';
import styles from './VideoPlayer.module.css';

export function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSource, setVideoSource] = useState<string>('');

  const { playhead, clips } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);
  const getItemById = useMediaLibraryStore((state) => state.getItemById);

  const { isPlaying, playbackSpeed, loopEnabled, loopStart, loopEnd } = usePlaybackStore();
  const pause = usePlaybackStore((state) => state.pause);

  // Log when video source changes
  useEffect(() => {
    debugLog('VIDEO_PLAYER', 'VideoPlayer: Video source changed to:', videoSource);
  }, [videoSource]);

  // Update video source based on clip at playhead
  useEffect(() => {
    // Find the clip at the current playhead position
    const activeClip = clips.find((clip) => {
      const effectiveStart = clip.startTime;
      const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
      const effectiveEnd = effectiveStart + effectiveDuration;
      return effectiveStart <= playhead && effectiveEnd >= playhead;
    });

    debugLog('VIDEO_PLAYER', 'VideoPlayer: Active clip at playhead', playhead, ':', activeClip);

    if (activeClip) {
      // Check if it's a URL (demo clips) or a media library item
      if (activeClip.mediaId.startsWith('http')) {
        // Demo clip with URL
        debugLog('VIDEO_PLAYER', 'VideoPlayer: Using demo URL:', activeClip.mediaId);
        setVideoSource(activeClip.mediaId);
      } else {
        // Media library item
        const mediaItem = getItemById(activeClip.mediaId);
        debugLog('VIDEO_PLAYER', 'VideoPlayer: Found media item:', mediaItem);
        if (mediaItem) {
          // For Electron, use file:// protocol directly (webSecurity is disabled)
          const mediaUrl = `file://${mediaItem.path}`;
          debugLog('VIDEO_PLAYER', 'VideoPlayer: Setting media URL:', mediaUrl);
          setVideoSource(mediaUrl);
        } else {
          debugLog('VIDEO_PLAYER', 'VideoPlayer: Media item not found, using fallback');
          // Fallback to demo video if media not found
          setVideoSource('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
        }
      }
    } else {
      debugLog('VIDEO_PLAYER', 'VideoPlayer: No active clip, using demo video');
      // No clip at playhead, use demo video
      setVideoSource('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
    }
  }, [playhead, clips, getItemById]);

  // Sync timeline playhead → video.currentTime (when not playing)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isPlaying) return;

    // Find the active clip to calculate the correct video time
    const activeClip = clips.find((clip) => {
      const effectiveStart = clip.startTime;
      const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
      const effectiveEnd = effectiveStart + effectiveDuration;
      return effectiveStart <= playhead && effectiveEnd >= playhead;
    });

    if (activeClip) {
      // Calculate video time relative to clip start + trim offset
      const timeIntoClip = playhead - activeClip.startTime;
      const videoTime = activeClip.trimStart + timeIntoClip;
      video.currentTime = videoTime;
    } else {
      // No active clip, just use playhead as-is
      video.currentTime = playhead;
    }
  }, [playhead, isPlaying, clips]);

  // Sync video.currentTime → timeline playhead (during playback)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (isPlaying) {
        // Find the active clip to calculate timeline position
        const activeClip = clips.find((clip) => {
          const effectiveStart = clip.startTime;
          const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
          const effectiveEnd = effectiveStart + effectiveDuration;
          return effectiveStart <= playhead && effectiveEnd >= playhead;
        });

        if (activeClip) {
          // Calculate timeline position from video time
          const videoTime = video.currentTime;
          const timeIntoClip = videoTime - activeClip.trimStart;
          const timelinePosition = activeClip.startTime + timeIntoClip;
          setPlayhead(timelinePosition);

          // Check if we've reached the end of the clip
          const effectiveDuration = activeClip.duration - activeClip.trimStart - activeClip.trimEnd;
          if (timeIntoClip >= effectiveDuration) {
            // Move to next clip or pause
            pause();
          }
        } else {
          // No active clip, use video time directly
          setPlayhead(video.currentTime);
        }

        // Loop handling
        if (loopEnabled && playhead >= loopEnd) {
          setPlayhead(loopStart);
        }
      }
    };

    const handleEnded = () => {
      if (loopEnabled) {
        setPlayhead(loopStart);
      } else {
        pause();
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [isPlaying, loopEnabled, loopStart, loopEnd, setPlayhead, pause, clips, playhead]);

  // Sync isPlaying → video.play() / video.pause()
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play().catch((err) => {
        console.error('Failed to play video:', err);
        pause();
      });
    } else {
      video.pause();
    }
  }, [isPlaying, pause]);

  // Sync playbackSpeed → video.playbackRate
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.playbackRate = playbackSpeed;
  }, [playbackSpeed]);

  // Handle video errors
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleError = (e: Event) => {
      const error = (e.target as HTMLVideoElement).error;
      console.error('VideoPlayer: Video error occurred:', {
        code: error?.code,
        message: error?.message,
        src: video.src,
        networkState: video.networkState,
        readyState: video.readyState,
      });
    };

    video.addEventListener('error', handleError);
    return () => video.removeEventListener('error', handleError);
  }, []);

  return (
    <div className={styles.container}>
      <video
        ref={videoRef}
        className={styles.video}
        src={videoSource}
        // Source is dynamically set based on clip at playhead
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
