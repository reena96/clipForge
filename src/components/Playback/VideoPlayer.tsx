import { useRef, useEffect, useState } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { usePlaybackStore } from '@/store/playbackStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import { debugLog } from '@/utils/debug';
import { clipContainsTime } from '@/utils/timelineUtils';
import styles from './VideoPlayer.module.css';

export function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSource, setVideoSource] = useState<string>('');
  const [sourceVersion, setSourceVersion] = useState<number>(0); // Force effect re-run

  const { playhead, clips } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);
  const getItemById = useMediaLibraryStore((state) => state.getItemById);

  const { isPlaying, playbackSpeed, loopEnabled, loopStart, loopEnd } = usePlaybackStore();
  const pause = usePlaybackStore((state) => state.pause);
  const play = usePlaybackStore((state) => state.play);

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
    // If multiple clips overlap, pick the one that starts latest (most recent)
    const matchingClips = clips.filter((clip) => clipContainsTime(clip, playhead));

    const activeClip = matchingClips.length > 0
      ? matchingClips.reduce((latest, current) =>
          current.startTime > latest.startTime ? current : latest
        )
      : undefined;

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
    // If multiple clips overlap, pick the one that starts latest
    const matchingClips = clips.filter((clip) => clipContainsTime(clip, playhead));

    const activeClip = matchingClips.length > 0
      ? matchingClips.reduce((latest, current) =>
          current.startTime > latest.startTime ? current : latest
        )
      : undefined;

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

  // Track whether we were playing when clip ended (for resuming after transition)
  const wasPlayingRef = useRef(false);
  const transitionHandledRef = useRef(false);

  // Update wasPlayingRef whenever isPlaying changes
  useEffect(() => {
    wasPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Sync video.currentTime → timeline playhead (during playback)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      debugLog('VIDEO_PLAYER', '⏱️ handleTimeUpdate called, isPlaying:', isPlaying);

      if (isPlaying) {
        // Find the active clip to calculate timeline position
        // If multiple clips overlap, pick the one that starts latest
        const matchingClips = clips.filter((clip) => clipContainsTime(clip, playhead));

        const activeClip = matchingClips.length > 0
          ? matchingClips.reduce((latest, current) =>
              current.startTime > latest.startTime ? current : latest
            )
          : undefined;

        if (activeClip) {
          // Calculate timeline position from video time
          const videoTime = video.currentTime;
          const timeIntoClip = videoTime - activeClip.trimStart;
          const timelinePosition = activeClip.startTime + timeIntoClip;

          // Clamp to clip boundaries to handle floating point precision issues
          // This prevents playhead from going slightly before clip start due to video.currentTime rounding
          const clampedPosition = Math.max(activeClip.startTime, timelinePosition);

          if (clampedPosition !== timelinePosition) {
            debugLog('VIDEO_PLAYER', '⚠️ Clamped playhead from', timelinePosition.toFixed(4), 'to', clampedPosition.toFixed(4),
              '(prevented jumping to previous clip)');
          }

          setPlayhead(clampedPosition);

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

            // Find next clip with tolerance for small gaps/overlaps (0.1s)
            const TRANSITION_TOLERANCE = 0.1;
            const nextClip = clips
              .filter(c => c.trackId === activeClip.trackId)
              .filter(c => c.id !== activeClip.id) // Exclude current clip
              .filter(c => c.startTime >= clipEndTime - TRANSITION_TOLERANCE) // Allow small overlaps
              .sort((a, b) => a.startTime - b.startTime)[0]; // Get earliest one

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
              // Increment version to force isPlaying effect to re-run (needed for same-source clips)
              setSourceVersion(v => v + 1);
              // Mark transition as handled so handleEnded doesn't duplicate work
              transitionHandledRef.current = true;
              setTimeout(() => {
                transitionHandledRef.current = false;
              }, 100); // Reset after 100ms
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
      debugLog('VIDEO_PLAYER', '🏁 Video "ended" event fired');

      // If handleTimeUpdate already handled the transition, resume playback
      // (We must have been playing if we got an ended event during playback)
      if (transitionHandledRef.current) {
        debugLog('VIDEO_PLAYER', '✓ Transition already handled by handleTimeUpdate');
        debugLog('VIDEO_PLAYER', '▶️ Resuming playback for next clip');
        play();
        return;
      }

      // Handle loop case
      if (loopEnabled) {
        debugLog('VIDEO_PLAYER', '🔁 Loop enabled, restarting from:', loopStart);
        setPlayhead(loopStart);
        return;
      }

      // Find the active clip (the one that just ended)
      const matchingClips = clips.filter((clip) => clipContainsTime(clip, playhead));
      const activeClip = matchingClips.length > 0
        ? matchingClips.reduce((latest, current) =>
            current.startTime > latest.startTime ? current : latest
          )
        : undefined;

      if (activeClip) {
        const effectiveDuration = activeClip.duration - activeClip.trimStart - activeClip.trimEnd;
        const clipEndTime = activeClip.startTime + effectiveDuration;
        const TRANSITION_TOLERANCE = 0.1;

        debugLog('VIDEO_PLAYER', '🔍 Video ended, looking for next clip on track:', activeClip.trackId);

        const nextClip = clips
          .filter(c => c.trackId === activeClip.trackId)
          .filter(c => c.id !== activeClip.id)
          .filter(c => c.startTime >= clipEndTime - TRANSITION_TOLERANCE)
          .sort((a, b) => a.startTime - b.startTime)[0];

        debugLog('VIDEO_PLAYER', '🎬 Clip ended via "ended" event:', {
          activeClipId: activeClip.id,
          clipEndTime: clipEndTime.toFixed(2),
          nextClipFound: !!nextClip,
          nextClipId: nextClip?.id,
        });

        if (nextClip) {
          // Move to next clip (same as handleTimeUpdate)
          debugLog('VIDEO_PLAYER', '▶️ Transitioning to next clip:', nextClip.id, 'at time:', nextClip.startTime);
          setPlayhead(nextClip.startTime);
          setSourceVersion(v => v + 1);

          // Resume playback if we were playing before the clip ended
          // (The pause event fires before ended event, so we use the ref)
          if (wasPlayingRef.current) {
            debugLog('VIDEO_PLAYER', '▶️ Resuming playback for next clip');
            play();
          }
        } else {
          // No next clip found - this is the last clip, pause playback
          debugLog('VIDEO_PLAYER', '⏸️ Last clip ended, no next clip found - pausing playback');
          pause();
        }
      } else {
        // No active clip, just pause
        debugLog('VIDEO_PLAYER', '⏸️ Video ended with no active clip - pausing playback');
        pause();
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [isPlaying, loopEnabled, loopStart, loopEnd, setPlayhead, pause, play, clips, playhead]);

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
  }, [isPlaying, pause, videoSource, sourceVersion]); // Re-run when video source or version changes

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

  // Sync video pause state with UI
  // If video pauses unexpectedly (network issue, error, etc.), update UI to show play button
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePause = () => {
      // Don't interfere if we're in the middle of a transition
      if (transitionHandledRef.current) {
        debugLog('VIDEO_PLAYER', '⏸️ Video paused during transition, ignoring');
        return;
      }

      // Only update store if we think we're playing but video actually paused
      // This catches unexpected pauses (errors, interruptions, etc.)
      if (isPlaying && video.paused) {
        debugLog('VIDEO_PLAYER', '⚠️ Video paused unexpectedly, updating UI state');
        pause();
      }
    };

    const handlePlay = () => {
      debugLog('VIDEO_PLAYER', '▶️ Video play event fired');
    };

    video.addEventListener('pause', handlePause);
    video.addEventListener('play', handlePlay);

    return () => {
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('play', handlePlay);
    };
  }, [isPlaying, pause]);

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
