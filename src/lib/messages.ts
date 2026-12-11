/** Background worker -> YouTube content script, when the toolbar icon is clicked. */
export interface TogglePanel {
  type: 'toggle-panel';
}

/**
 * Content script -> background worker: call one of the website's
 * /api/extension routes. Backend requests are made only by the worker.
 */
export type ApiRequest =
  | { type: 'api'; route: 'session' }
  | { type: 'api'; route: 'transcript'; videoId: string }
  | { type: 'api'; route: 'translate'; videoId: string; to: string };

/** Worker -> content script. status 0: the website could not be reached. */
export type ApiResponse = { ok: true; data: unknown } | { ok: false; status: number; message: string };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

export function isTogglePanel(value: unknown): value is TogglePanel {
  return isObject(value) && value.type === 'toggle-panel';
}

export function isApiRequest(value: unknown): value is ApiRequest {
  if (!isObject(value) || value.type !== 'api') return false;
  if (value.route === 'session') return true;
  if (typeof value.videoId !== 'string') return false;
  if (value.route === 'transcript') return true;
  return value.route === 'translate' && typeof value.to === 'string';
}
