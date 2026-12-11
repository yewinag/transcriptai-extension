/**
 * Calls the website's /api/extension routes from the background worker. The
 * website adds the backend API key; the extension never has it. The website's
 * login cookie is sent with each request (credentials: "include"), so the user
 * signs in on the website only.
 */
import type { ApiRequest, ApiResponse } from './messages';
import { WEBSITE_URL } from './website';

const TIMEOUT_MS = 60_000;
const UNREACHABLE = 'TranscriptAI is not reachable. Please check your connection and try again.';

export function apiUrl(request: ApiRequest, base = WEBSITE_URL): string {
  const url = new URL(`/api/extension/${request.route}`, base);
  if (request.route !== 'session') url.searchParams.set('url', request.videoId);
  if (request.route === 'translate') url.searchParams.set('to', request.to);
  return url.toString();
}

export async function callWebsite(request: ApiRequest, fetchImpl: typeof fetch = fetch): Promise<ApiResponse> {
  let response: Response;
  try {
    response = await fetchImpl(apiUrl(request), {
      credentials: 'include',
      // The website accepts only requests with this header (fe/src/lib/extension-api.ts).
      headers: { 'X-TranscriptAI-Extension': '1' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error('TranscriptAI: website request failed', error);
    return { ok: false, status: 0, message: UNREACHABLE };
  }

  const body: unknown = await response.json().catch(() => null);
  if (response.ok) return { ok: true, data: body };

  const message =
    typeof body === 'object' && body !== null && typeof (body as { message?: unknown }).message === 'string'
      ? (body as { message: string }).message
      : response.status === 403
        ? 'TranscriptAI does not accept this extension yet. Please contact support.'
        : 'Something went wrong. Please try again.';
  return { ok: false, status: response.status, message };
}
