import { describe, expect, it } from 'vitest';
import { cleanDocumentTitle, parseVideoId, seekTo } from './youtube';

describe('parseVideoId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&list=PL1', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/watch?list=PL1&v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/shorts/abcDEF12_-3', 'abcDEF12_-3'],
    ['https://www.youtube.com/live/abcDEF12_-3?si=x', 'abcDEF12_-3'],
    ['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ])('%s -> %s', (url, id) => {
    expect(parseVideoId(url)).toBe(id);
  });

  it.each([
    'https://www.youtube.com/',
    'https://www.youtube.com/results?search_query=x',
    'https://www.youtube.com/@channel',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/watch?v=short',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ%3Cscript',
    'https://example.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com.evil.com/watch?v=dQw4w9WgXcQ',
    'not a url',
  ])('%s is not a video', (url) => {
    expect(parseVideoId(url)).toBeNull();
  });
});

describe('cleanDocumentTitle', () => {
  it('removes the notification count and the " - YouTube" suffix', () => {
    expect(cleanDocumentTitle('(3) How rockets work - YouTube')).toBe('How rockets work');
  });
  it('returns null for the bare site title', () => {
    expect(cleanDocumentTitle('YouTube')).toBeNull();
    expect(cleanDocumentTitle('  ')).toBeNull();
  });
});

describe('seekTo', () => {
  it('sets the player time', () => {
    const video = { currentTime: 0 };
    expect(seekTo(video, 65)).toBe(true);
    expect(video.currentTime).toBe(65);
  });
  it('fails without a player or with a bad time', () => {
    expect(seekTo(null, 5)).toBe(false);
    expect(seekTo({ currentTime: 0 }, -1)).toBe(false);
    expect(seekTo({ currentTime: 0 }, Number.NaN)).toBe(false);
  });
});
