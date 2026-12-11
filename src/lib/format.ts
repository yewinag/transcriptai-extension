import type { TranscriptSegment } from '../types/video';

/** 4_000 -> "00:04"; 65_000 -> "01:05"; 3_725_000 -> "1:02:05". */
export function formatTimestamp(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
}

/** Transcript as plain text, one segment per line, in order, with or without timestamps. */
export function transcriptToText(segments: TranscriptSegment[], withTimestamps: boolean): string {
  return segments
    .map((segment) => (withTimestamps ? `[${formatTimestamp(segment.startMs)}] ${segment.text}` : segment.text))
    .join('\n');
}
