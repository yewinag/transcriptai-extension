/**
 * Page-side wrappers used by the in-page panel. They run in the YouTube content
 * script, so they use web APIs, not chrome.tabs.
 */
import { cleanDocumentTitle, parseVideoId, seekTo } from './youtube';
import type { VideoInfo } from '../types/video';

export async function openTab(url: string): Promise<void> {
  window.open(url, '_blank', 'noopener');
}

export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

/** The video on this YouTube page, or null when the page is not a video. */
export function readPageVideo(): VideoInfo | null {
  const videoId = parseVideoId(location.href);
  if (!videoId) return null;
  const heading = document.querySelector('ytd-watch-metadata h1')?.textContent?.trim();
  return { videoId, title: heading || cleanDocumentTitle(document.title) };
}

/**
 * Calls `onChange` with the page's video now and whenever it changes:
 * YouTube navigates in-page, or the title arrives late. Returns a stop function.
 */
export function watchPageVideo(onChange: (video: VideoInfo | null) => void): () => void {
  let last: string | undefined;
  const check = () => {
    const video = readPageVideo();
    const key = JSON.stringify(video);
    if (key === last) return;
    last = key;
    onChange(video);
  };

  document.addEventListener('yt-navigate-finish', check);
  window.addEventListener('popstate', check);
  const titleElement = document.querySelector('title');
  const observer = new MutationObserver(check);
  if (titleElement) observer.observe(titleElement, { childList: true });
  check();

  return () => {
    document.removeEventListener('yt-navigate-finish', check);
    window.removeEventListener('popstate', check);
    observer.disconnect();
  };
}

/** Moves YouTube's player to `seconds`. Resolves false when there is no player. */
export async function seekPlayer(seconds: number): Promise<boolean> {
  const player =
    document.querySelector<HTMLVideoElement>('video.html5-main-video') ?? document.querySelector('video');
  return seekTo(player, seconds);
}

/** Calls `handler` when the user comes back to this tab. Returns a stop function. */
export function onPageFocus(handler: () => void): () => void {
  const onVisible = () => {
    if (document.visibilityState === 'visible') handler();
  };
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', handler);
  return () => {
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', handler);
  };
}
