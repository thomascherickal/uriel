import { useEffect, useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, renderHook, act } from '@testing-library/react';
import { createThomasDefaultState } from '../../data/presets';
import { AiAssistantDrawer } from '../../components/assistant/AiAssistantDrawer';
import { useAssistantChat } from '../../hooks/useAssistantChat';
import type { SupervisorState } from '../../types';

const run = vi.fn();
const saved = vi.fn<(state: SupervisorState) => void>();
const latest = () => saved.mock.lastCall![0];

function Saved() {
  const [state, setState] = useState(createThomasDefaultState);
  useEffect(() => saved(state), [state]);
  return <AiAssistantDrawer state={state} activeLabel="Home" onChangeState={setState} onRunAction={run} onClose={vi.fn()} />;
}

const send = (text: string) => {
  fireEvent.change(screen.getByPlaceholderText(/Ask AI Assistant/), { target: { value: text } });
  fireEvent.click(screen.getByLabelText('Send question'));
};

describe('assistant panel', () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); run.mockClear(); });

  it('saves the chat and applies a change only after approval', () => {
    render(<Saved />);
    send('focus 25');
    expect(run).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(run).toHaveBeenCalledWith(expect.objectContaining({ type: 'start-focus', minutes: 25 }));
    send('focus 40');
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(run).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('Dismissed')).toBeInTheDocument();
    expect(latest().assistantChat).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: 'Clear chat' }));
    expect(latest().assistantChat).toEqual([]);
  });

  it('offers Chrome built-in AI when the browser has it and shows its proposals', async () => {
    vi.stubGlobal('LanguageModel', { availability: async () => 'available', create: async () => ({ prompt: async () => 'Sure.\nACTION: ship app\nACTION: ship article', destroy: vi.fn() }) });
    render(<Saved />);
    fireEvent.change(screen.getByLabelText('Select AI Assistant engine'), { target: { value: 'chrome' } });
    send('help me');
    expect(await screen.findAllByRole('button', { name: 'Approve' })).toHaveLength(2);
    fireEvent.click(screen.getAllByRole('button', { name: 'Dismiss' })[0]);
    expect(screen.getAllByRole('button', { name: 'Approve' })).toHaveLength(1);
    expect(screen.getByText('Sure.')).toBeInTheDocument();
  });

  it('keeps an unsaved chat and ignores answers to unknown proposals', () => {
    const { result } = renderHook(() => useAssistantChat({ state: createThomasDefaultState(), activeLabel: 'Home' }));
    act(() => { void result.current.ask('  ', 'auto'); });
    expect(result.current.messages).toEqual([]);
    act(() => { void result.current.ask('focus 10', 'auto'); });
    act(() => result.current.answer('missing', 0, 'approved'));
    act(() => result.current.answer(result.current.messages[1].id, 0, 'approved'));
    expect(result.current.messages[1].changes?.[0].status).toBe('approved');
    act(() => result.current.clear());
    expect(result.current.messages).toEqual([]);
  });
});
