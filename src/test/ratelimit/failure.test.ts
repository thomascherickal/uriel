import { describe, expect, it } from 'vitest';
import { explainFailure, httpFail, ProviderHttpError, statusOf } from '../../lib/ai/failure';

describe('plain reasons for failed AI calls', () => {
  it('keeps the status on HTTP errors', () => {
    const e = httpFail('OpenRouter API', 429);
    expect(e).toBeInstanceOf(ProviderHttpError);
    expect(e.message).toBe('OpenRouter API returned HTTP 429');
    expect([statusOf(e), statusOf(new Error('x')), statusOf('x')]).toEqual([429, 0, 0]);
  });

  it.each([
    [429, /rate limited \(HTTP 429\).*retried once.*pick another model below/],
    [401, /rejected the API key \(HTTP 401\)/],
    [403, /rejected the API key \(HTTP 403\)/],
    [402, /no credits left \(HTTP 402\)/],
    [404, /does not offer this model \(HTTP 404\)/],
    [503, /server problem \(HTTP 503\)/],
    [418, /did not answer \(X returned HTTP 418\)\. Check its API key/],
  ])('HTTP %i', (status, text) => expect(explainFailure('OpenRouter', httpFail('X', status))).toMatch(text));

  it('names network errors and unknown throws', () => {
    expect(explainFailure('OpenRouter', new TypeError('Failed to fetch'))).toContain('(Failed to fetch)');
    expect(explainFailure('OpenRouter', 'boom')).toContain('(unknown error)');
  });
});
