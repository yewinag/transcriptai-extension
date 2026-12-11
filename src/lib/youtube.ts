/** Pure helpers for YouTube pages. No browser APIs, so they are unit tested. */

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * The video ID of a youtube.com page URL, or null when the page is not a video
 * (home, search, channel...). Supports /watch?v=, /shorts/ and /live/.
 */
export function parseVideoId(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null; // Not a URL at all: not a video page.
  }
  if (url.hostname !== 'www.youtube.com' && url.hostname !== 'youtube.com' && url.hostname !== 'm.youtube.com') {
    return null;
  }
  let id: string | null = null;
  if (url.pathname === '/watch') id = url.searchParams.get('v');
  else {
    const match = url.pathname.match(/^\/(shorts|live)\/([^/]+)/);
    id = match?.[2] ?? null;
  }
  return id && VIDEO_ID.test(id) ? id : null;
}

/** "(3) Some title - YouTube" -> "Some title". Empty or bare "YouTube" -> null. */
export function cleanDocumentTitle(title: string): string | null {
  const cleaned = title
    .replace(/^\(\d+\)\s*/, '')
    .replace(/\s*-\s*YouTube$/, '')
    .trim();
  return cleaned && cleaned !== 'YouTube' ? cleaned : null;
}

export interface Seekable {
  currentTime: number;
}

/** Moves the player to `seconds`. Returns false when there is no player. */
export function seekTo(video: Seekable | null, seconds: number): boolean {
  if (!video || !Number.isFinite(seconds) || seconds < 0) return false;
  video.currentTime = seconds;
  return true;
}
