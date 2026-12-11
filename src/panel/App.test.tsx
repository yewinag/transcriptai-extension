import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { websiteLinks } from '../lib/website';
import type { Session } from '../types/session';
import type { Transcript, VideoInfo } from '../types/video';
import type { PanelDeps } from './deps';
import { PanelRoot, type PanelLayout } from './PanelRoot';

afterEach(cleanup);

const VIDEO_A: VideoInfo = { videoId: 'aaaaaaaaaaa', title: 'Video A' };
const VIDEO_B: VideoInfo = { videoId: 'bbbbbbbbbbb', title: 'Video B' };
const SIGNED_IN: Session = { signedIn: true, user: { email: 'mya@example.com', name: 'Mya Mya' } };

class FakeApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const transcript = (videoId: string, languageCode: string, texts: string[]): Transcript => ({
  videoId,
  title: null,
  language: languageCode === 'en' ? 'English' : languageCode,
  languageCode,
  captionType: 'manual',
  segments: texts.map((text, i) => ({ startMs: i === 0 ? 4_000 : 65_000, endMs: 0, text })),
});

function setup(overrides: Partial<PanelDeps> = {}) {
  let push: (video: VideoInfo | null) => void = () => {};
  let toggle: () => void = () => {};
  let focus: () => void = () => {};
  const layouts: PanelLayout[] = [];
  const deps: PanelDeps = {
    seek: vi.fn(async () => true),
    openTab: vi.fn(async () => {}),
    copyText: vi.fn(async () => {}),
    getSession: vi.fn(async () => SIGNED_IN),
    getTranscript: vi.fn(async (videoId: string) => transcript(videoId, 'en', [`First line of ${videoId}`, 'Second line'])),
    getTranslation: vi.fn(async (videoId: string, to: string) =>
      transcript(videoId, to, to === 'my' ? ['မင်္ဂလာပါ'] : [`In ${to}`]),
    ),
    onPageFocus: (handler) => {
      focus = handler;
      return () => {};
    },
    ...overrides,
  };
  render(
    <PanelRoot
      deps={deps}
      watchVideo={(onChange) => {
        push = onChange;
        return () => {};
      }}
      onToggleRequest={(handler) => {
        toggle = handler;
        return () => {};
      }}
      onLayoutChange={(layout) => {
        layouts.push(layout);
      }}
    />,
  );
  return {
    deps,
    layouts,
    show: (video: VideoInfo | null) => act(() => push(video)),
    clickToolbar: () => act(() => toggle()),
    focusTab: () => act(() => focus()),
  };
}

const languageSelect = () => screen.getByRole('combobox', { name: 'Transcript language' });

describe('panel: who sees what', () => {
  it('shows nothing on pages without a video', () => {
    const { show, layouts } = setup();
    show(null);
    expect(screen.queryByRole('region', { name: 'TranscriptAI' })).toBeNull();
    expect(layouts.at(-1)).toBe('hidden');
  });

  it('guests see no transcript: sign in, register or chat', async () => {
    const { deps, show } = setup({ getSession: vi.fn(async () => ({ signedIn: false }) as Session) });
    show(VIDEO_A);
    expect(await screen.findByRole('heading', { name: 'Sign in to see the transcript' })).toBeTruthy();
    expect(deps.getTranscript).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Account' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create a free account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Chat with us' }));
    expect(deps.openTab).toHaveBeenNthCalledWith(1, websiteLinks.login);
    expect(deps.openTab).toHaveBeenNthCalledWith(2, websiteLinks.register);
    expect(deps.openTab).toHaveBeenNthCalledWith(3, websiteLinks.support);
  });

  it('a guest who signs in on the website gets the transcript on returning to the tab', async () => {
    const getSession = vi.fn<() => Promise<Session>>().mockResolvedValueOnce({ signedIn: false }).mockResolvedValue(SIGNED_IN);
    const { focusTab, show } = setup({ getSession });
    show(VIDEO_A);
    await screen.findByRole('heading', { name: 'Sign in to see the transcript' });
    focusTab();
    expect(await screen.findByText('First line of aaaaaaaaaaa')).toBeTruthy();
  });

  it('falls back to the guest view when the website says the login ended', async () => {
    const { show } = setup({
      getTranscript: vi.fn(async () => {
        throw new FakeApiError('Sign in to TranscriptAI to see transcripts.', 401);
      }),
    });
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    show(VIDEO_A);
    expect(await screen.findByRole('heading', { name: 'Sign in to see the transcript' })).toBeTruthy();
    spy.mockRestore();
  });

  it('shows the website error when the sign-in check fails, with retry', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const getSession = vi
      .fn<() => Promise<Session>>()
      .mockRejectedValueOnce(new Error('TranscriptAI is not reachable. Please check your connection and try again.'))
      .mockResolvedValue(SIGNED_IN);
    const { show } = setup({ getSession });
    show(VIDEO_A);
    expect((await screen.findByRole('alert')).textContent).toContain('not reachable');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('First line of aaaaaaaaaaa')).toBeTruthy();
    spy.mockRestore();
  });
});

describe('panel: transcript', () => {
  it('loads the transcript automatically and shows [mm:ss] timestamps that seek', async () => {
    const { deps, show } = setup();
    show(VIDEO_A);
    expect(await screen.findByText('First line of aaaaaaaaaaa')).toBeTruthy();
    expect(deps.getTranscript).toHaveBeenCalledWith('aaaaaaaaaaa');
    expect(screen.getByRole('button', { name: 'Play from 00:04' }).textContent).toBe('[00:04]');

    fireEvent.click(screen.getByRole('button', { name: 'Play from 01:05' }));
    expect(deps.seek).toHaveBeenCalledWith(65);
  });

  it('shows no AI tools', async () => {
    const { show } = setup();
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');
    expect(screen.queryByText(/summary|summarize|chat with ai|insight/i)).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it('tells the user when the video cannot be moved', async () => {
    const { show } = setup({ seek: vi.fn(async () => false) });
    show(VIDEO_A);
    fireEvent.click(await screen.findByRole('button', { name: 'Play from 00:04' }));
    expect(await screen.findByText(/Could not move the video/)).toBeTruthy();
  });

  it('shows the backend message for a video without captions, with retry', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const getTranscript = vi
      .fn()
      .mockRejectedValueOnce(new FakeApiError('This video has no captions.', 404))
      .mockResolvedValue(transcript('aaaaaaaaaaa', 'en', ['Loaded on retry']));
    const { show } = setup({ getTranscript });
    show(VIDEO_A);
    expect((await screen.findByRole('alert')).textContent).toContain('This video has no captions.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Loaded on retry')).toBeTruthy();
    spy.mockRestore();
  });

  it('copies with timestamps by default, and without from the menu', async () => {
    const { deps, show } = setup();
    show(VIDEO_A);
    fireEvent.click(await screen.findByRole('button', { name: 'Copy with timestamp' }));
    expect(deps.copyText).toHaveBeenLastCalledWith('[00:04] First line of aaaaaaaaaaa\n[01:05] Second line');
    expect(await screen.findByText('Copied')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Copy options' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Copy without timestamp' }));
    expect(deps.copyText).toHaveBeenLastCalledWith('First line of aaaaaaaaaaa\nSecond line');
    expect(screen.getByRole('button', { name: 'Copy without timestamp' })).toBeTruthy();
  });

  it('reports a failed copy', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { show } = setup({ copyText: vi.fn(async () => Promise.reject(new Error('denied'))) });
    show(VIDEO_A);
    fireEvent.click(await screen.findByRole('button', { name: 'Copy with timestamp' }));
    expect(await screen.findByText('Could not copy. Please try again.')).toBeTruthy();
    spy.mockRestore();
  });

  it('copy is disabled while nothing is shown', () => {
    const { show } = setup({ getTranscript: vi.fn(() => new Promise<Transcript>(() => {})) });
    show(VIDEO_A);
    return screen.findByRole('button', { name: 'Copy with timestamp' }).then((button) => {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    });
  });

  it('follows the new video and loads its transcript', async () => {
    const { show } = setup();
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');
    show(VIDEO_B);
    expect(await screen.findByText('First line of bbbbbbbbbbb')).toBeTruthy();
    expect(screen.queryByText('First line of aaaaaaaaaaa')).toBeNull();
  });
});

describe('panel: translation', () => {
  it('offers the original and the website languages', async () => {
    const { show } = setup();
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');
    const options = within(languageSelect()).getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual([
      'English (original)',
      'Thai (ไทย)',
      'Burmese (မြန်မာ)',
      'German (Deutsch)',
      'Vietnamese (Tiếng Việt)',
      'Japanese (日本語)',
    ]);
  });

  it('translates on request, keeps the original, and does not fetch twice', async () => {
    const { deps, show } = setup();
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');

    fireEvent.change(languageSelect(), { target: { value: 'my' } });
    expect(screen.getByText(/Translating to Burmese/)).toBeTruthy();
    const burmese = await screen.findByText('မင်္ဂလာပါ');
    expect(burmese.closest('ol')?.getAttribute('lang')).toBe('my');
    expect(screen.getByText(/Translated from English/)).toBeTruthy();
    expect(deps.getTranslation).toHaveBeenCalledWith('aaaaaaaaaaa', 'my');

    fireEvent.change(languageSelect(), { target: { value: 'original' } });
    expect(screen.getByText('First line of aaaaaaaaaaa')).toBeTruthy();
    expect(deps.getTranscript).toHaveBeenCalledTimes(1);

    fireEvent.change(languageSelect(), { target: { value: 'my' } });
    expect(screen.getByText('မင်္ဂလာပါ')).toBeTruthy();
    expect(deps.getTranslation).toHaveBeenCalledTimes(1);
  });

  it('copies the language on screen', async () => {
    const { deps, show } = setup();
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');
    fireEvent.change(languageSelect(), { target: { value: 'my' } });
    await screen.findByText('မင်္ဂလာပါ');
    fireEvent.click(screen.getByRole('button', { name: 'Copy with timestamp' }));
    expect(deps.copyText).toHaveBeenLastCalledWith('[00:04] မင်္ဂလာပါ');
  });

  it('shows a translation error with retry, and the original still works', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const getTranslation = vi
      .fn()
      .mockRejectedValueOnce(new FakeApiError('Could not translate. Please try again later.', 502))
      .mockResolvedValue(transcript('aaaaaaaaaaa', 'ja', ['こんにちは']));
    const { show } = setup({ getTranslation });
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');

    fireEvent.change(languageSelect(), { target: { value: 'ja' } });
    expect((await screen.findByRole('alert')).textContent).toContain('Could not translate');

    fireEvent.change(languageSelect(), { target: { value: 'original' } });
    expect(screen.getByText('First line of aaaaaaaaaaa')).toBeTruthy();

    fireEvent.change(languageSelect(), { target: { value: 'ja' } });
    expect(await screen.findByText('こんにちは')).toBeTruthy();
    spy.mockRestore();
  });
});

describe('panel: frame', () => {
  it('can be hidden and shown again, from the panel or the toolbar icon', async () => {
    const { show, layouts, clickToolbar } = setup();
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');
    fireEvent.click(screen.getByRole('button', { name: 'Hide TranscriptAI' }));
    expect(layouts.at(-1)).toBe('collapsed');

    fireEvent.click(screen.getByRole('button', { name: /Show transcript/ }));
    expect(layouts.at(-1)).toBe('open');

    clickToolbar();
    expect(layouts.at(-1)).toBe('collapsed');
    clickToolbar();
    expect(layouts.at(-1)).toBe('open');
  });

  it('shows the signed-in account, and returns to the same transcript', async () => {
    const { deps, show } = setup();
    show(VIDEO_A);
    await screen.findByText('First line of aaaaaaaaaaa');
    fireEvent.click(screen.getByRole('button', { name: 'Account' }));
    expect(screen.getByRole('heading', { name: 'Welcome Back' })).toBeTruthy();
    expect(screen.getByText('Mya Mya')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'View Plans' }));
    expect(deps.openTab).toHaveBeenCalledWith(websiteLinks.plans);

    fireEvent.click(screen.getByRole('button', { name: 'Back to transcript' }));
    expect(screen.getByText('First line of aaaaaaaaaaa')).toBeTruthy();
    expect(deps.getTranscript).toHaveBeenCalledTimes(1);
  });
});
