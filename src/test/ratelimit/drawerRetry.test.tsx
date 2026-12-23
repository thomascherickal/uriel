import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { RETRY_WAITS_MS } from '../../lib/ai/assistant';
import { connectOpenRouter, setOpenRouterModels } from '../../services/openrouter';
import { AiAssistantDrawer } from '../../components/assistant/AiAssistantDrawer';

const base = createThomasDefaultState();
const state = { ...base, aiProviders: setOpenRouterModels(connectOpenRouter(base.aiProviders, 'sk-or-v1-x'), ['a/free:free', 'b/paid'], 'a/free:free') };
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

describe('assistant panel after a rate limit', () => {
  it('retries with the picked model and makes it the panel engine', async () => {
    vi.useFakeTimers();
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('{}', { status: 429 }));
    render(<AiAssistantDrawer state={state} activeLabel="Home" onClose={vi.fn()} />);
    fireEvent.change(screen.getByPlaceholderText(/Ask AI Assistant/), { target: { value: 'plan my day' } });
    await act(async () => { fireEvent.click(screen.getByLabelText('Send question')); await vi.advanceTimersByTimeAsync(RETRY_WAITS_MS[0]); });
    expect(screen.getByText(/rate limited \(HTTP 429\)/)).toBeTruthy();
    spy.mockImplementation(async () => new Response(JSON.stringify({ choices: [{ message: { content: 'paid answer' } }] }), { status: 200 }));
    fireEvent.change(screen.getByLabelText('Model to retry with'), { target: { value: 'openrouter:b/paid' } });
    await act(async () => { fireEvent.click(screen.getByText('Retry with this model')); await vi.advanceTimersByTimeAsync(0); });
    expect(screen.getByText('paid answer')).toBeTruthy();
    expect((screen.getByLabelText('Select AI Assistant engine') as HTMLSelectElement).value).toBe('openrouter:b/paid');
  });
});
