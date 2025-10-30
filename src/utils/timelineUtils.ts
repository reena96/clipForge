import { TimelineClip } from '@/store/timelineStore';

/**
 * Timeline Utilities
 *
 * Provides collision detection and smart snapping for timeline clips
 */

const SNAP_THRESHOLD = 0.5; // Snap if within 0.5 seconds of another clip

/**
 * Get the effective end time of a clip (accounting for trim)
 */
export function getClipEndTime(clip: TimelineClip): number {
  return clip.startTime + clip.duration - clip.trimStart - clip.trimEnd;
}

/**
 * Get the effective duration of a clip (accounting for trim)
 */
export function getClipEffectiveDuration(clip: TimelineClip): number {
  return clip.duration - clip.trimStart - clip.trimEnd;
}

/**
 * Check if a time position is within a clip's boundaries
 *
 * Uses exclusive end boundary semantics: [startTime, endTime)
 * This means a clip from 0-5 contains time 0 but NOT time 5.
 *
 * This prevents ambiguity at boundaries where clips are adjacent:
 * - Clip1: [0, 2.667) - contains 0, 1, 2.666... but NOT 2.667
 * - Clip2: [2.667, 5) - contains 2.667, 2.668... but NOT 5
 *
 * @param clip - The timeline clip to check
 * @param time - The time position to check (in seconds)
 * @returns true if the time is within the clip's boundaries
 */
export function clipContainsTime(clip: TimelineClip, time: number): boolean {
  const effectiveStart = clip.startTime;
  const effectiveDuration = getClipEffectiveDuration(clip);
  const effectiveEnd = effectiveStart + effectiveDuration;

  // Inclusive start, exclusive end: [startTime, endTime)
  return effectiveStart <= time && effectiveEnd > time;
}

/**
 * Check if two time ranges overlap
 */
function rangesOverlap(
  start1: number,
  end1: number,
  start2: number,
  end2: number
): boolean {
  return start1 < end2 && end1 > start2;
}

/**
 * Find the nearest valid position for a clip, avoiding overlaps and applying smart snapping
 *
 * @param desiredStartTime - Where the user wants to place the clip
 * @param clipDuration - Duration of the clip being placed
 * @param trackId - Which track the clip is being placed on
 * @param existingClips - All clips currently on the timeline
 * @param excludeClipId - Optional: Clip ID to exclude (when moving an existing clip)
 * @returns The adjusted start time that avoids overlaps
 */
export function snapToValidPosition(
  desiredStartTime: number,
  clipDuration: number,
  trackId: 'main' | 'overlay',
  existingClips: TimelineClip[],
  excludeClipId?: string
): number {
  // Filter to clips on the same track (excluding the clip being moved)
  const trackClips = existingClips
    .filter(c => c.trackId === trackId)
    .filter(c => c.id !== excludeClipId)
    .map(clip => ({
      clip,
      startTime: clip.startTime,
      endTime: getClipEndTime(clip),
    }))
    .sort((a, b) => a.startTime - b.startTime);

  if (trackClips.length === 0) {
    // No other clips on this track, use desired position
    return Math.max(0, desiredStartTime);
  }

  const newClipEnd = desiredStartTime + clipDuration;

  // Check each existing clip for overlap or snap opportunity
  for (const { clip, startTime, endTime } of trackClips) {
    // Check for overlap
    if (rangesOverlap(desiredStartTime, newClipEnd, startTime, endTime)) {
      // Overlap detected! Snap to the end of this clip
      return endTime;
    }

    // Check if we're close to the end of this clip (snap zone)
    const distanceFromEnd = Math.abs(desiredStartTime - endTime);
    if (distanceFromEnd < SNAP_THRESHOLD) {
      // Snap exactly to the end of this clip (no gap)
      return endTime;
    }

    // Check if we're close to the start of this clip (snap zone)
    const distanceFromStart = Math.abs(newClipEnd - startTime);
    if (distanceFromStart < SNAP_THRESHOLD) {
      // Snap so our clip ends exactly where this clip starts
      return startTime - clipDuration;
    }
  }

  // No overlaps or snap points found, use desired position
  return Math.max(0, desiredStartTime);
}

/**
 * Find all clips that would overlap with a clip at the given position
 * Useful for visual feedback
 */
export function findOverlappingClips(
  startTime: number,
  duration: number,
  trackId: 'main' | 'overlay',
  existingClips: TimelineClip[],
  excludeClipId?: string
): TimelineClip[] {
  const endTime = startTime + duration;

  return existingClips.filter(clip => {
    if (clip.id === excludeClipId) return false;
    if (clip.trackId !== trackId) return false;

    const clipEnd = getClipEndTime(clip);
    return rangesOverlap(startTime, endTime, clip.startTime, clipEnd);
  });
}

/**
 * Check if a position would create an overlap
 */
export function wouldOverlap(
  startTime: number,
  duration: number,
  trackId: 'main' | 'overlay',
  existingClips: TimelineClip[],
  excludeClipId?: string
): boolean {
  return findOverlappingClips(startTime, duration, trackId, existingClips, excludeClipId).length > 0;
}
