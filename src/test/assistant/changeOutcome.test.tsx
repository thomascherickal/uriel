import { describe, expect, it, vi } from 'vitest';
import { act, render, renderHook, screen } from '@testing-library/react';
import { AssistantMessageList } from '../../components/assistant/AssistantMessageList';
import { createBlankSupervisorState } from '../../data/presets';
import { useAssistantChat } from '../../hooks/useAssistantChat';
import { executeCommandAction } from '../../services/commandExecutor';
import { parseCommandInput } from '../../services/commandParser';

const empty = { ...createBlankSupervisorState(), habits: [] };

describe('what an approved change did', () => {
  it('says so when no habit matches', () => {
    for (const command of ['+100 skips', 'violin 20m']) {
      const res = executeCommandAction(empty, parseCommandInput(command));
      expect(res.message).toMatch(/^No .* habit found/);
      expect(res.nextState).toBe(empty);
    }
  });

  it('keeps the result on the answered proposal and shows it', async () => {
    const onRunAction = vi.fn(() => 'No habit matching "violin" found');
    const { result } = renderHook(() => useAssistantChat({ state: empty, activeLabel: 'Home', onRunAction }));
    await act(() => result.current.ask('log violin 20', 'auto'));
    const reply = result.current.messages[1];
    act(() => result.current.answer(reply.id, 0, 'approved'));
    render(<AssistantMessageList messages={result.current.messages} onAnswer={vi.fn()} />);
    expect(screen.getByText('No habit matching "violin" found')).toBeTruthy();
  });
});
