import { afterEach, describe, expect, it, vi } from 'vitest';
import { newResetPin } from '../../lib/accounts/keys';

describe('reset PIN digits', () => {
  afterEach(() => vi.restoreAllMocks());

  it('redraws bytes of 250 and above so every digit is equally likely', () => {
    const draws = [[255, 250, 1, 2, 3, 4, 5, 6], [7, 8, 9, 0, 1, 2, 3, 4]];
    vi.spyOn(crypto, 'getRandomValues').mockImplementation(<T extends ArrayBufferView | null>(arr: T): T => {
      (arr as unknown as Uint8Array).set(draws.shift()!);
      return arr;
    });
    expect(newResetPin()).toBe('12345678');
  });
});
