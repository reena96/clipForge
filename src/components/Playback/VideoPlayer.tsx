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

  // Log when playing state changes
  useEffect(() => {
    debugLog('VIDEO_PLAYER', '🎮 isPlaying changed to:', isPlaying);
  }, [isPlaying]);

  // Log when video source changes
  useEffect(() => {
    debugLog('VIDEO_PLAYER', '🎥 Video source changed to:', videoSource);
  }, [videoSource]);

  // Update video source based on clip at playhead
  useEffect(() => {
    debugLog('VIDEO_PLAYER', '📍 Playhead changed to:', playhead.toFixed(2), 'seconds');

    // Find the clip at the current playhead position
    const activeClip = clips.find((clip) => {
      const effectiveStart = clip.startTime;
      const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
      const effectiveEnd = effectiveStart + effectiveDuration;
      return effectiveStart <= playhead && effectiveEnd >= playhead;
    });

    debugLog('VIDEO_PLAYER', '🎬 Active clip at playhead:', activeClip ? {
      id: activeClip.id,
      mediaId: activeClip.mediaId,
      startTime: activeClip.startTime,
      duration: activeClip.duration,
      trimStart: activeClip.trimStart,
      trimEnd: activeClip.trimEnd,
      effectiveDuration: activeClip.duration - activeClip.trimStart - activeClip.trimEnd
    } : 'NONE');

    if (activeClip) {
      // Check if it's a URL (demo clips) or a media library item
      let newSource = '';

      if (activeClip.mediaId.startsWith('http')) {
        // Demo clip with URL
        debugLog('VIDEO_PLAYER', '🌐 Using demo URL:', activeClip.mediaId);
        newSource = activeClip.mediaId;
      } else {
        // Media library item
        const mediaItem = getItemById(activeClip.mediaId);
        debugLog('VIDEO_PLAYER', '📁 Found media item:', mediaItem?.name);
        if (mediaItem) {
          // For Electron, use file:// protocol directly (webSecurity is disabled)
          newSource = `file://${mediaItem.path}`;
          debugLog('VIDEO_PLAYER', '💾 Media URL:', newSource);
        } else {
          debugLog('VIDEO_PLAYER', '⚠️ Media item not found, clearing video');
        }
      }

      // Always update source state - React won't reload the video if src hasn't changed
      debugLog('VIDEO_PLAYER', '🔄 Setting video source to:', newSource, '(was:', videoSource, ')');
      setVideoSource(newSource);
    } else {
      debugLog('VIDEO_PLAYER', '❌ No active clip at playhead, clearing video');
      // No clip at playhead, clear video
      if (videoSource !== '') {
        setVideoSource('');
      }
    }
  }, [playhead, clips, getItemById, videoSource]);

  // Sync timeline playhead → video.currentTime (when not playing OR when video source changes)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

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

      debugLog('VIDEO_PLAYER', '🎯 Setting video.currentTime to:', videoTime.toFixed(2),
        'for playhead:', playhead.toFixed(2), 'timeIntoClip:', timeIntoClip.toFixed(2));

      video.currentTime = videoTime;
    } else {
      // No active clip, just use playhead as-is
      video.currentTime = playhead;
    }
  }, [playhead, clips, videoSource]); // Also run when videoSource changes!

  // Sync video.currentTime → timeline playhead (during playback)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      debugLog('VIDEO_PLAYER', '⏱️ handleTimeUpdate called, isPlaying:', isPlaying);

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

          debugLog('VIDEO_PLAYER', '⏱️ Time update:', {
            videoTime: videoTime.toFixed(2),
            timeIntoClip: timeIntoClip.toFixed(2),
            effectiveDuration: effectiveDuration.toFixed(2),
            clipEndingSoon: timeIntoClip >= effectiveDuration - 0.5
          });

          if (timeIntoClip >= effectiveDuration) {
            // Find next clip on the same track
            const clipEndTime = activeClip.startTime + effectiveDuration;

            debugLog('VIDEO_PLAYER', '🔍 Looking for next clip. All clips:', clips.map(c => ({
              id: c.id,
              mediaId: c.mediaId,
              startTime: c.startTime,
              track: c.trackId,
              duration: c.duration - c.trimStart - c.trimEnd
            })));

            const nextClip = clips
              .filter(c => c.trackId === activeClip.trackId)
              .sort((a, b) => a.startTime - b.startTime)
              .find(c => c.startTime >= clipEndTime);

            debugLog('VIDEO_PLAYER', '🎬 Clip ended:', {
              activeClipId: activeClip.id,
              activeClipTrack: activeClip.trackId,
              clipEndTime: clipEndTime.toFixed(2),
              nextClipFound: !!nextClip,
              nextClipId: nextClip?.id,
              nextClipStartTime: nextClip?.startTime
            });

            if (nextClip) {
              // Move to next clip
              debugLog('VIDEO_PLAYER', '▶️ Moving to next clip:', nextClip.id, 'at time:', nextClip.startTime);
              setPlayhead(nextClip.startTime);
            } else {
              // No next clip, pause playback
              debugLog('VIDEO_PLAYER', '⏸️ No next clip found, pausing playback');
              pause();
            }
          }
        } else {
          debugLog('VIDEO_PLAYER', '⚠️ No active clip during playback, video time:', video.currentTime.toFixed(2));
          // No active clip, use video time directly
          setPlayhead(video.currentTime);
        }

        // Loop handling
        if (loopEnabled && playhead >= loopEnd) {
          debugLog('VIDEO_PLAYER', '🔁 Loop enabled, jumping to:', loopStart);
          setPlayhead(loopStart);
        }
      }
    };

    const handleEnded = () => {
      debugLog('VIDEO_PLAYER', '🏁 Video "ended" event fired (ignoring - handleTimeUpdate handles transitions)');

      // Only handle loop case here - clip transitions are handled by handleTimeUpdate
      if (loopEnabled) {
        debugLog('VIDEO_PLAYER', '🔁 Loop enabled, restarting from:', loopStart);
        setPlayhead(loopStart);
      }

      // Note: We don't pause here because:
      // 1. handleTimeUpdate already handles moving to next clip
      // 2. This "ended" event often fires from the OLD video after we've switched sources
      // 3. Pausing here would incorrectly stop playback when transitioning between clips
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
      debugLog('VIDEO_PLAYER', '▶️ Playing video, source:', videoSource);

      // Wait for video to be ready before playing
      const playWhenReady = () => {
        video.play().catch((err) => {
          // Ignore "interrupted by new load request" - this is expected when rapidly changing sources
          if (err.name === 'AbortError') {
            debugLog('VIDEO_PLAYER', '⚠️ Play interrupted (source changed) - ignoring');
            return;
          }
          console.error('Failed to play video:', err);
          pause();
        });
      };

      // If video is already ready, play immediately
      if (video.readyState >= 3) { // HAVE_FUTURE_DATA or greater
        playWhenReady();
      } else {
        // Otherwise wait for canplay event
        const handleCanPlay = () => {
          debugLog('VIDEO_PLAYER', '✅ Video ready, playing now');
          playWhenReady();
        };
        video.addEventListener('canplay', handleCanPlay, { once: true });

        // Cleanup if component unmounts before video is ready
        return () => {
          video.removeEventListener('canplay', handleCanPlay);
        };
      }
    } else {
      debugLog('VIDEO_PLAYER', '⏸️ Pausing video');
      video.pause();
    }
  }, [isPlaying, pause, videoSource]); // Re-run when video source changes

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
        src={videoSource || undefined}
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
