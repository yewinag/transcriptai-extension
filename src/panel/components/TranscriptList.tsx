import { formatTimestamp } from '../../lib/format';
import type { TranscriptSegment } from '../../types/video';

interface TranscriptListProps {
  segments: TranscriptSegment[];
  /** BCP 47 code of the text shown, so Burmese gets its font and line height. */
  lang: string;
  onSeek: (ms: number) => void;
}

export function TranscriptList({ segments, lang, onSeek }: TranscriptListProps) {
  return (
    <ol aria-label="Transcript" lang={lang} className="flex flex-col gap-5">
      {segments.map((segment, index) => (
        <li key={`${segment.startMs}-${index}`} className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onSeek(segment.startMs)}
            aria-label={`Play from ${formatTimestamp(segment.startMs)}`}
            className="w-fit rounded-[4px] font-mono text-[13px] font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            [{formatTimestamp(segment.startMs)}]
          </button>
          <p className="segment-text text-[15px] leading-7 break-words text-fg">{segment.text}</p>
        </li>
      ))}
    </ol>
  );
}
