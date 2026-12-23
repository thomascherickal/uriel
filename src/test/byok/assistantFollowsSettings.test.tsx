import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { AiAssistantDrawer } from '../../components/assistant/AiAssistantDrawer';
import { askAiAssistant, pickAssistantProvider } from '../../lib/ai/assistant';
import { connectOpenRouter, setOpenRouterModels } from '../../services/openrouter';

const base = createThomasDefaultState();
const MODELS = ['openai/gpt-5', 'anthropic/claude-sonnet-5-5', 'google/gemini-4'];
const withRouter = (pick: string) => ({ ...base, aiProviders: setOpenRouterModels(connectOpenRouter(base.aiProviders, 'sk-or-v1-mine'), MODELS, pick) });
const sentModel = (spy: ReturnType<typeof vi.spyOn>) => JSON.parse(((spy.mock.calls.at(-1) as [string, RequestInit])[1]).body as string).model;
const reply = () => new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), { status: 200 });
afterEach(() => vi.restoreAllMocks());

describe('the assistant follows the model chosen in Settings', () => {
  it('Auto uses the OpenRouter model picked in Settings, and the next pick right away', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => reply());
    await askAiAssistant(withRouter('openai/gpt-5'), 'Home', 'hi', 'auto');
    expect(sentModel(spy)).toBe('openai/gpt-5');
    await askAiAssistant(withRouter('google/gemini-4'), 'Home', 'hi', 'auto');
    expect(sentModel(spy)).toBe('google/gemini-4');
  });

  it('a model picked in the assistant list is used without changing Settings', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => reply());
    const state = withRouter('openai/gpt-5');
    await askAiAssistant(state, 'Home', 'hi', 'openrouter:google/gemini-4');
    expect(sentModel(spy)).toBe('google/gemini-4');
    expect(state.aiProviders.find((p) => p.id === 'openrouter')?.defaultModel).toBe('openai/gpt-5');
  });

  it('the list shows the Settings model on Auto and every OpenRouter model', () => {
    render(<AiAssistantDrawer state={withRouter('openai/gpt-5')} activeLabel="Home" onClose={vi.fn()} />);
    const picker = screen.getByLabelText('Select AI Assistant engine') as HTMLSelectElement;
    expect(picker.options[0].textContent).toBe('Auto: OpenRouter · openai/gpt-5');
    for (const m of MODELS) expect([...picker.options].some((o) => o.value === `openrouter:${m}`)).toBe(true);
    fireEvent.change(picker, { target: { value: 'openrouter:google/gemini-4' } });
    expect(picker.value).toBe('openrouter:google/gemini-4');
  });

  it('without a key the list explains the setup and offers no OpenRouter model', () => {
    render(<AiAssistantDrawer state={base} activeLabel="Home" onClose={vi.fn()} />);
    const picker = screen.getByLabelText('Select AI Assistant engine') as HTMLSelectElement;
    expect(picker.options[0].textContent).toContain('no AI connected');
    expect([...picker.options].some((o) => o.value.startsWith('openrouter:'))).toBe(false);
    expect(screen.getByText(/Models appear here once you save a key/)).toBeTruthy();
  });

  it('picking an OpenRouter model with no OpenRouter provider gives no engine', () => {
    expect(pickAssistantProvider([], 'openrouter:openai/gpt-5')).toBeNull();
  });

  it('lists just the Settings model when OpenRouter has no model list yet', () => {
    const state = withRouter('openai/gpt-5');
    const aiProviders = state.aiProviders.map((p) => (p.id === 'openrouter' ? { ...p, availableModels: undefined } : p));
    render(<AiAssistantDrawer state={{ ...state, aiProviders }} activeLabel="Home" onClose={vi.fn()} />);
    const picker = screen.getByLabelText('Select AI Assistant engine') as HTMLSelectElement;
    expect([...picker.options].filter((o) => o.value.startsWith('openrouter:')).map((o) => o.value)).toEqual(['openrouter:openai/gpt-5']);
  });
});
