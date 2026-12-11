import { describe, expect, it } from 'vitest';
import { initialsFor } from './account-display';

describe('initialsFor', () => {
  it('uses first and last word of the name', () => {
    expect(initialsFor('ye win aung', null)).toBe('YA');
  });
  it('uses one letter for a one-word name', () => {
    expect(initialsFor('Mya', 'x@y.com')).toBe('M');
  });
  it('falls back to the email local part', () => {
    expect(initialsFor('  ', 'john@example.com')).toBe('JO');
  });
  it('returns ? when nothing is known', () => {
    expect(initialsFor(null, null)).toBe('?');
  });
});
