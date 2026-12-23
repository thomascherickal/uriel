/** A provider answered with an HTTP error. The status says what went wrong. */
export class ProviderHttpError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ProviderHttpError';
    this.status = status;
  }
}

export const httpFail = (label: string, status: number): ProviderHttpError => new ProviderHttpError(`${label} returned HTTP ${status}`, status);

export const statusOf = (error: unknown): number => (error instanceof ProviderHttpError ? error.status : 0);

/** Plain words for a failed call, so the user knows what to do next. */
export function explainFailure(name: string, error: unknown): string {
  const status = statusOf(error);
  if (status === 429) return `${name} is rate limited (HTTP 429): too many requests for this model right now. Uriel retried once and it is still busy. Wait a minute, or pick another model below and retry. Free models (names ending in :free) allow about 20 requests a minute and a daily limit.`;
  if (status === 401 || status === 403) return `${name} rejected the API key (HTTP ${status}). Check the key in Settings.`;
  if (status === 402) return `${name} says the account has no credits left (HTTP 402). Add credits or pick a free model.`;
  if (status === 404) return `${name} does not offer this model (HTTP 404). Pick another model in Settings.`;
  if (status >= 500) return `${name} had a server problem (HTTP ${status}). Try again shortly or pick another model.`;
  const why = error instanceof Error ? error.message : 'unknown error';
  return `${name} did not answer (${why}). Check its API key, model and endpoint in Settings.`;
}
