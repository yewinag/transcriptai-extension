import { describe, expect, it, vi } from 'vitest';
import { apiUrl, callWebsite } from './website-api';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('apiUrl', () => {
  it('builds the three website routes', () => {
    expect(apiUrl({ type: 'api', route: 'session' }, 'https://site.test')).toBe('https://site.test/api/extension/session');
    expect(apiUrl({ type: 'api', route: 'transcript', videoId: 'abc' }, 'https://site.test')).toBe(
      'https://site.test/api/extension/transcript?url=abc',
    );
    expect(apiUrl({ type: 'api', route: 'translate', videoId: 'abc', to: 'my' }, 'https://site.test')).toBe(
      'https://site.test/api/extension/translate?url=abc&to=my',
    );
  });
});

describe('callWebsite', () => {
  it('sends the login cookie and returns the data', async () => {
    const fetchImpl = vi.fn(async () => json(200, { signedIn: false }));
    expect(await callWebsite({ type: 'api', route: 'session' }, fetchImpl)).toEqual({ ok: true, data: { signedIn: false } });
    expect(fetchImpl).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ credentials: 'include', headers: { 'X-TranscriptAI-Extension': '1' } }),
    );
  });

  it('passes on the website error message and status', async () => {
    const fetchImpl = vi.fn(async () => json(404, { message: 'This video has no captions.' }));
    expect(await callWebsite({ type: 'api', route: 'transcript', videoId: 'x' }, fetchImpl)).toEqual({
      ok: false,
      status: 404,
      message: 'This video has no captions.',
    });
  });

  it('explains a refused extension (403 has no body)', async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 403 }));
    const result = await callWebsite({ type: 'api', route: 'session' }, fetchImpl);
    expect(result).toMatchObject({ ok: false, status: 403 });
  });

  it('reports an unreachable website as status 0', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    expect(await callWebsite({ type: 'api', route: 'session' }, fetchImpl)).toMatchObject({ ok: false, status: 0 });
    spy.mockRestore();
  });
});
