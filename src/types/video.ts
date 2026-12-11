/** The YouTube video open in a tab, as the content script reads it. */
export interface VideoInfo {
  videoId: string;
  /** null until YouTube has shown the title. */
  title: string | null;
}

/** Mirrors the backend `Transcript` type (nodejs-service GET /videos/transcript). */
export interface TranscriptSegment {
  startMs: number;
  endMs: number;
  text: string;
}

export interface Transcript {
  videoId: string;
  title: string | null;
  /** Language name, e.g. "English". */
  language: string;
  /** Language code, e.g. "en"; for a translation, the target code. */
  languageCode: string;
  captionType: 'manual' | 'automatic';
  segments: TranscriptSegment[];
}
