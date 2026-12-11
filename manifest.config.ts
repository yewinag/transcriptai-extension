import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json' with { type: 'json' };

// The panel is drawn inside YouTube's watch page, in the right-hand column
// (product owner, 2026-12-11). The content script runs on YouTube only.
// "activeTab" (no install warning) lets the toolbar icon see the current tab's
// address when clicked, to reload a YouTube tab that predates the extension.
// Host access to the TranscriptAI website (only) lets the background worker call
// its /api/extension routes with the user's website login.
export const DEFAULT_WEBSITE_URL = 'http://localhost:3000';

export function buildManifest(websiteUrl: string) {
  const websiteOrigin = new URL(websiteUrl).origin;
  return defineManifest({
    manifest_version: 3,
    name: 'TranscriptAI',
    description: 'Watch Less. Understand More. Understand YouTube videos with transcripts and AI summaries.',
    version: pkg.version,
    icons: {
      16: 'icons/icon-16.png',
      32: 'icons/icon-32.png',
      48: 'icons/icon-48.png',
      128: 'icons/icon-128.png',
    },
    action: {
      default_title: 'Show or hide TranscriptAI',
      default_icon: {
        16: 'icons/icon-16.png',
        32: 'icons/icon-32.png',
        48: 'icons/icon-48.png',
      },
    },
    background: {
      service_worker: 'src/background/index.ts',
      type: 'module',
    },
    content_scripts: [
      {
        matches: ['https://www.youtube.com/*'],
        js: ['src/content/index.tsx'],
        run_at: 'document_idle',
      },
    ],
    permissions: ['activeTab'],
    host_permissions: [`${websiteOrigin}/*`],
  });
}
