import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { askAiAssistant, RETRY_WAITS_MS } from '../../lib/ai/assistant';
import { connectOpenRouter, setOpenRouterModels } from '../../services/openrouter';
import { useAssistantChat } from '../../hooks/useAssistantChat';
import { AssistantMessageList } from '../../components/assistant/AssistantMessageList';

const base = createThomasDefaultState();
const state = { ...base, aiProviders: setOpenRouterModels(connectOpenRouter(base.aiProviders, 'sk-or-v1-x'), ['a/free:free', 'b/paid'], 'a/free:free') };
const limited = () => new Response('{}', { status: 429 });
const ok = () => new Response(JSON.stringify({ choices: [{ message: { content: 'live' } }] }), { status: 200 });
const noWait = vi.fn(async () => {});
afterEach(() => { vi.restoreAllMocks(); noWait.mockClear(); });

describe('rate limits (HTTP 429)', () => {
  it('retries exactly once by itself', () => expect(RETRY_WAITS_MS).toHaveLength(1));

  it('succeeds when the automatic retry gets through', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(limited()).mockResolvedValueOnce(ok());
    const res = await askAiAssistant(state, 'Home', 'hi', 'auto', [], noWait);
    expect(res).toEqual({ providerName: 'OpenRouter (a/free:free)', summary: 'live' });
    expect(spy).toHaveBeenCalledTimes(2);
    expect(noWait).toHaveBeenCalledWith(RETRY_WAITS_MS[0]);
  });

  it('stops after one retry, says rate limited and flags it', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => limited());
    const res = await askAiAssistant(state, 'Home', 'hi', 'auto', [], noWait);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(res.rateLimited).toBe(true);
    expect(res.summary).toMatch(/^OpenRouter is rate limited \(HTTP 429\)/);
  });

  it('does not retry other errors', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('{}', { status: 401 }));
    const res = await askAiAssistant(state, 'Home', 'hi', 'auto', [], noWait);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(res.rateLimited).toBeUndefined();
  });

  it('waits with a real timer by default', async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(limited()).mockResolvedValueOnce(ok());
    const pending = askAiAssistant(state, 'Home', 'hi', 'auto');
    await vi.advanceTimersByTimeAsync(RETRY_WAITS_MS[0]);
    expect((await pending).summary).toBe('live');
    vi.useRealTimers();
  });
});

describe('retry with a model the user picks', () => {
  it('the chat keeps the question on a rate-limited reply, and retrying asks it again with the chosen model', async () => {
    vi.useFakeTimers();
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => limited());
    const { result } = renderHook(() => useAssistantChat({ state, activeLabel: 'Home' }));
    await act(async () => { const p = result.current.ask('plan my day', 'auto'); await vi.advanceTimersByTimeAsync(RETRY_WAITS_MS[0]); await p; });
    vi.useRealTimers();
    const reply = result.current.messages.at(-1)!;
    expect(reply.retry).toEqual({ question: 'plan my day' });
    const onRetry = vi.fn();
    render(<AssistantMessageList messages={result.current.messages} onAnswer={vi.fn()} providers={state.aiProviders} onRetry={onRetry} />);
    fireEvent.change(screen.getByLabelText('Model to retry with'), { target: { value: 'openrouter:b/paid' } });
    fireEvent.click(screen.getByText('Retry with this model'));
    expect(onRetry).toHaveBeenCalledWith('plan my day', 'openrouter:b/paid');
    spy.mockImplementation(async () => ok());
    await act(async () => { await result.current.ask('plan my day', 'openrouter:b/paid'); });
    expect(JSON.parse((spy.mock.calls.at(-1)![1] as RequestInit).body as string).model).toBe('b/paid');
    expect(result.current.messages.at(-1)).toMatchObject({ text: 'live' });
    expect(result.current.messages.at(-1)!.retry).toBeUndefined();
  });

  it('shows no retry control without a handler', () => {
    render(<AssistantMessageList messages={[{ id: 'a', role: 'assistant', text: 't', timestamp: '', retry: { question: 'q' } }]} onAnswer={vi.fn()} />);
    expect(screen.queryByText('Retry with this model')).toBeNull();
  });
});
