import { useRef, useEffect } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { usePlaybackStore } from '@/store/playbackStore';
import styles from './VideoPlayer.module.css';

export function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);

  const { playhead } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);

  const { isPlaying, playbackSpeed, loopEnabled, loopStart, loopEnd } = usePlaybackStore();
  const pause = usePlaybackStore((state) => state.pause);

  // Sync timeline playhead → video.currentTime (when not playing)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isPlaying) return;

    video.currentTime = playhead;
  }, [playhead, isPlaying]);

  // Sync video.currentTime → timeline playhead (during playback)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (isPlaying) {
        setPlayhead(video.currentTime);

        // Loop handling
        if (loopEnabled && video.currentTime >= loopEnd) {
          video.currentTime = loopStart;
        }
      }
    };

    const handleEnded = () => {
      if (loopEnabled) {
        video.currentTime = loopStart;
        video.play().catch((err) => {
          console.error('Failed to loop video:', err);
          pause();
        });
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
  }, [isPlaying, loopEnabled, loopStart, loopEnd, setPlayhead, pause]);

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

  return (
    <div className={styles.container}>
      <video
        ref={videoRef}
        className={styles.video}
        // Source will be set dynamically based on timeline clips
        // For now, using alternative reliable demo video
        crossOrigin="anonymous"
      >
        <source
          src="https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4"
          type="video/mp4"
        />
        <source
          src="https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
          type="video/mp4"
        />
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
