// Runs on www.youtube.com. Draws the TranscriptAI panel at the top of YouTube's
// right-hand column on watch pages, inside a shadow root so styles never mix.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { copyText, onPageFocus, openTab, seekPlayer, watchPageVideo } from '../lib/browser';
import { isTogglePanel } from '../lib/messages';
import { PanelRoot, type PanelLayout } from '../panel/PanelRoot';
import type { PanelDeps } from '../panel/deps';
import { getSession, getTranscript, getTranslation } from '../services/api';
import css from './panel.css?inline';

const HOST_ID = 'transcriptai-panel';
const MIN_HEIGHT = 420;
const CHECK_MS = 1000;

const deps: PanelDeps = {
  seek: seekPlayer,
  openTab,
  copyText,
  getSession,
  getTranscript,
  getTranslation,
  onPageFocus,
};

const host = document.createElement('div');
host.id = HOST_ID;
host.style.marginBottom = '12px';
host.style.display = 'none';
const shadow = host.attachShadow({ mode: 'open' });
const style = document.createElement('style');
style.textContent = css;
const mount = document.createElement('div');
mount.style.height = '100%';
shadow.append(style, mount);

/** YouTube's right-hand column on a watch page (it moves under the video in theater mode). */
function findColumn(): Element | null {
  return document.querySelector('ytd-watch-flexy #secondary-inner') ?? document.querySelector('ytd-watch-flexy #secondary');
}

/** YouTube re-renders its layout; put the panel back at the top of the column when it falls out. */
function placeHost(): void {
  const column = findColumn();
  if (column && host.parentElement !== column) column.prepend(host);
}

/**
 * Most of the window's height, like a reading pane beside the video, and never
 * shorter than the player. YouTube's top bar is 56px; the rest is spacing.
 */
const TOP_SPACE = 96;
function fitHeight(): void {
  const player = document.querySelector('#movie_player');
  const playerHeight = player ? player.getBoundingClientRect().height : 0;
  const height = Math.max(MIN_HEIGHT, playerHeight, window.innerHeight - TOP_SPACE);
  host.style.height = `${Math.round(height)}px`;
}

let layout: PanelLayout = 'hidden';
const onLayoutChange = (value: PanelLayout) => {
  layout = value;
  host.style.display = value === 'hidden' ? 'none' : 'block';
  if (value === 'hidden') return;
  placeHost();
  if (value === 'open') fitHeight();
  else host.style.height = 'auto';
};

const toggleHandlers = new Set<() => void>();
chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!isTogglePanel(message)) return false;
  toggleHandlers.forEach((handler) => handler());
  sendResponse({ ok: true });
  return false;
});
const onToggleRequest = (handler: () => void) => {
  toggleHandlers.add(handler);
  return () => {
    toggleHandlers.delete(handler);
  };
};

new ResizeObserver(() => layout === 'open' && fitHeight()).observe(document.documentElement);
document.addEventListener('yt-navigate-finish', () => layout !== 'hidden' && placeHost());
setInterval(() => layout !== 'hidden' && placeHost(), CHECK_MS);

createRoot(mount).render(
  <StrictMode>
    <PanelRoot deps={deps} watchVideo={watchPageVideo} onToggleRequest={onToggleRequest} onLayoutChange={onLayoutChange} />
  </StrictMode>,
);
