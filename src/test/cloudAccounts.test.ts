import { describe, expect, it } from 'vitest';
import { normalizeEmail, timingSafeEqual } from '../../cloud/accounts';

describe('cloud accounts helpers', () => {
  it('normalizes emails and compares hashes safely', () => {
    expect(normalizeEmail(null)).toBeNull();
    expect(normalizeEmail(undefined)).toBeNull();
    expect(normalizeEmail('  Me@Uriel.App ')).toBe('me@uriel.app');
    expect(timingSafeEqual('ab', 'abc')).toBe(false);
    expect(timingSafeEqual('ab', 'ac')).toBe(false);
    expect(timingSafeEqual('ab', 'ab')).toBe(true);
  });
});
