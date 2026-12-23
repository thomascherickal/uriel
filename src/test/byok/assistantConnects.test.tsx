import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { askAiAssistant } from '../../lib/ai/assistant';
import { AiConfigPane } from '../../components/ai/AiConfigPane';

const base = createThomasDefaultState();
const reply = () => new Response(JSON.stringify({ content: [{ text: 'live answer' }] }), { status: 200 });
const withKey = (key: string) => ({ ...base, aiProviders: base.aiProviders.map((p) => (p.id === 'claude' ? { ...p, apiKey: key, permissionGranted: false, isDefault: false } : p)) });
afterEach(() => vi.restoreAllMocks());

describe('selecting an AI with its own API key connects it immediately', () => {
  it('a typed key is enough: the assistant answers live, not offline', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => reply());
    const res = await askAiAssistant(withKey('sk-mine'), 'Home', 'hi', 'auto');
    expect(res.summary).toBe('live answer');
    expect(spy).toHaveBeenCalledTimes(1);
    expect((await askAiAssistant(withKey('sk-mine'), 'Home', 'hi', 'claude')).providerName).toContain('Claude');
  });

  it('with no key the assistant stays on the offline helper and sends nothing', async () => {
    const spy = vi.spyOn(globalThis, 'fetch');
    expect((await askAiAssistant(withKey(''), 'Home', 'hi', 'auto')).providerName).toBe('Uriel Offline Supervisor');
    expect(spy).not.toHaveBeenCalled();
  });

  it('when the provider fails, the answer says why instead of silently going offline', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 401 }));
    const res = await askAiAssistant(withKey('sk-bad'), 'Home', 'hi', 'auto');
    expect(res.providerName).toContain('Offline Fallback');
    expect(res.summary).toMatch(/Claude did not answer \(Claude API returned HTTP 401\)\. Check its API key/);
    vi.spyOn(globalThis, 'fetch').mockRejectedValue('boom');
    expect((await askAiAssistant(withKey('sk-bad'), 'Home', 'hi', 'auto')).summary).toContain('unknown error');
  });

  it('typing a key in AI Hub connects it; clearing it disconnects, and no consent box exists', () => {
    const onPatch = vi.fn();
    render(<AiConfigPane selected={base.aiProviders[0]} onToggleDefault={vi.fn()} onPatch={onPatch} />);
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
    expect(screen.getByText(/never a subscription login/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/API Key/), { target: { value: 'sk-new' } });
    expect(onPatch).toHaveBeenLastCalledWith({ apiKey: 'sk-new', permissionGranted: true });
    fireEvent.change(screen.getByLabelText(/API Key/), { target: { value: ' ' } });
    expect(onPatch).toHaveBeenLastCalledWith({ apiKey: ' ', permissionGranted: false });
  });
});
