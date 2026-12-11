import { describe, expect, it } from 'vitest';
import { formatTimestamp, transcriptToText } from './format';

describe('formatTimestamp', () => {
  it.each([
    [0, '00:00'],
    [4_400, '00:04'],
    [65_000, '01:05'],
    [3_725_000, '1:02:05'],
    [-10, '00:00'],
  ])('%d ms -> %s', (ms, text) => {
    expect(formatTimestamp(ms)).toBe(text);
  });
});

describe('transcriptToText', () => {
  const segments = [
    { startMs: 0, endMs: 1000, text: 'Hello' },
    { startMs: 61_000, endMs: 62_000, text: 'မင်္ဂလာပါ' },
  ];
  it('adds timestamps when asked, in order', () => {
    expect(transcriptToText(segments, true)).toBe('[00:00] Hello\n[01:01] မင်္ဂလာပါ');
  });
  it('leaves them out otherwise', () => {
    expect(transcriptToText(segments, false)).toBe('Hello\nမင်္ဂလာပါ');
  });
});
