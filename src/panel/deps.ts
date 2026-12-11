import type { Session } from '../types/session';
import type { Transcript } from '../types/video';

/** Everything the panel needs from outside React. Tests pass fakes. */
export interface PanelDeps {
  /** Moves YouTube's player. Resolves false when it could not. */
  seek: (seconds: number) => Promise<boolean>;
  openTab: (url: string) => Promise<void>;
  copyText: (text: string) => Promise<void>;
  getSession: () => Promise<Session>;
  /** Rejects with an ApiError (status 401: not signed in). */
  getTranscript: (videoId: string) => Promise<Transcript>;
  getTranslation: (videoId: string, to: string) => Promise<Transcript>;
  /** Calls back when the user may have signed in or out elsewhere (tab focus). */
  onPageFocus: (handler: () => void) => () => void;
}
