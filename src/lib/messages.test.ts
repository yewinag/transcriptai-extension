import { describe, expect, it } from 'vitest';
import { isApiRequest, isTogglePanel } from './messages';

describe('isTogglePanel', () => {
  it('accepts only the toggle message', () => {
    expect(isTogglePanel({ type: 'toggle-panel' })).toBe(true);
    expect(isTogglePanel({ type: 'other' })).toBe(false);
    expect(isTogglePanel(null)).toBe(false);
  });
});

describe('isApiRequest', () => {
  it('accepts the three website routes with their fields', () => {
    expect(isApiRequest({ type: 'api', route: 'session' })).toBe(true);
    expect(isApiRequest({ type: 'api', route: 'transcript', videoId: 'abc' })).toBe(true);
    expect(isApiRequest({ type: 'api', route: 'translate', videoId: 'abc', to: 'my' })).toBe(true);
  });
  it('refuses anything else', () => {
    expect(isApiRequest({ type: 'api', route: 'transcript' })).toBe(false);
    expect(isApiRequest({ type: 'api', route: 'translate', videoId: 'abc' })).toBe(false);
    expect(isApiRequest({ type: 'api', route: 'admin', videoId: 'abc' })).toBe(false);
    expect(isApiRequest({ type: 'toggle-panel' })).toBe(false);
  });
});
