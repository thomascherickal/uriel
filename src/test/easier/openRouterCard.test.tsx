import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useEffect, useState } from 'react';
import type { AiProviderConfig } from '../../types';
import { createDefaultAiProviders } from '../../data/presets/aiDefaults';
import { OpenRouterCard } from '../../components/views/OpenRouterCard';
import { getOpenRouter } from '../../services/openrouter';

afterEach(() => vi.unstubAllGlobals());
const models = (ids: string[]) => vi.fn(async (url: string) => (url.endsWith('/models') ? { ok: true, json: async () => ({ data: ids.map((id) => ({ id })) }) } : { ok: true }));

const Harness = ({ seenRef }: { seenRef: { current: AiProviderConfig[] } }) => {
  const [providers, setProviders] = useState(createDefaultAiProviders());
  useEffect(() => { seenRef.current = providers; });
  return <OpenRouterCard providers={providers} onChange={(u) => setProviders(u)} />;
};

describe('OpenRouterCard', () => {
  it('auto-loads the live model list, filters it and picks a model', async () => {
    vi.stubGlobal('fetch', models(['anthropic/a', 'openai/b', 'google/c']));
    const seen = { current: [] as AiProviderConfig[] };
    render(<Harness seenRef={seen} />);
    await waitFor(() => expect(screen.getByText(/3 available/)).toBeTruthy());
    fireEvent.change(screen.getByLabelText(/Find a model/), { target: { value: 'openai' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['anthropic/claude-sonnet-5-5', 'openai/b']);
    fireEvent.change(screen.getByLabelText('Model', { selector: 'select' }), { target: { value: 'openai/b' } });
    expect(getOpenRouter(seen.current)?.defaultModel).toBe('openai/b');
    fireEvent.click(screen.getByText(/Refresh list/));
    await waitFor(() => expect(screen.getByText(/Refresh list/)).toBeTruthy());
  });

  it('saves and tests the key, connecting OpenRouter', async () => {
    vi.stubGlobal('fetch', models(['a/b']));
    const seen = { current: [] as AiProviderConfig[] };
    render(<Harness seenRef={seen} />);
    fireEvent.change(screen.getByLabelText(/OpenRouter API key/), { target: { value: 'sk-or-x' } });
    fireEvent.click(screen.getByText('Save and test'));
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/Key accepted/));
    expect(getOpenRouter(seen.current)).toMatchObject({ apiKey: 'sk-or-x', permissionGranted: true });
    fireEvent.change(screen.getByLabelText(/OpenRouter API key/), { target: { value: '' } });
    fireEvent.click(screen.getByText('Save and test'));
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/Paste your key/));
  });

  it('keeps the built-in list when OpenRouter cannot be reached, and says when a key fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    render(<Harness seenRef={{ current: [] }} />);
    fireEvent.change(screen.getByLabelText(/OpenRouter API key/), { target: { value: 'k' } });
    fireEvent.click(screen.getByText('Save and test'));
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/Could not reach/));
    expect(screen.getAllByRole('option').length).toBeGreaterThan(3);
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })));
    fireEvent.click(screen.getByText('Save and test'));
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/did not accept/));
  });

  it('copes with a missing OpenRouter provider', () => {
    vi.stubGlobal('fetch', models([]));
    render(<OpenRouterCard providers={[]} onChange={vi.fn()} />);
    expect(screen.getByText(/0 available/)).toBeTruthy();
  });
});
