/**
 * Data access for the panel (runs in the content script). Each call is passed
 * to the background worker, which calls the website. No sample data.
 */
import type { ApiRequest, ApiResponse } from '../lib/messages';
import type { Session } from '../types/session';
import type { Transcript } from '../types/video';

/** A failed request. status 401 means the user is not signed in (any more). */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'ApiError';
  }
}

async function call<T>(request: ApiRequest): Promise<T> {
  let response: ApiResponse | undefined;
  try {
    response = (await chrome.runtime.sendMessage(request)) as ApiResponse | undefined;
  } catch (error) {
    // The extension was reloaded or updated while this page stayed open.
    throw new ApiError('TranscriptAI was updated. Please reload this page.', 0, { cause: error });
  }
  if (!response) throw new ApiError('Something went wrong. Please try again.', 0);
  if (!response.ok) throw new ApiError(response.message, response.status);
  return response.data as T;
}

export const getSession = () => call<Session>({ type: 'api', route: 'session' });

export const getTranscript = (videoId: string) => call<Transcript>({ type: 'api', route: 'transcript', videoId });

export const getTranslation = (videoId: string, to: string) =>
  call<Transcript>({ type: 'api', route: 'translate', videoId, to });
