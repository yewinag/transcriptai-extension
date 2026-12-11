/**
 * The TranscriptAI website. Set VITE_WEBSITE_URL at build time; it defaults to
 * the local website dev server. The manifest grants host access to this origin
 * only, so requests can carry the website's login cookie.
 */
export const WEBSITE_URL = (import.meta.env.VITE_WEBSITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

/** Only pages that exist on the website today (fe/src/app). */
export const websiteLinks = {
  plans: `${WEBSITE_URL}/pricing`,
  account: `${WEBSITE_URL}/account`,
  login: `${WEBSITE_URL}/login`,
  register: `${WEBSITE_URL}/register`,
  /** The support chat is on the website's pages (bottom corner). */
  support: `${WEBSITE_URL}/contact`,
} as const;

export const YOUTUBE_HOME = 'https://www.youtube.com/';
