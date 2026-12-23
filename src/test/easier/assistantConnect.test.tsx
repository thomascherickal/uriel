import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { AiAssistantDrawer } from '../../components/assistant/AiAssistantDrawer';
import { buildContextPrompt } from '../../lib/ai/prompt';
import { connectOpenRouter } from '../../services/openrouter';

describe('assistant needs OpenRouter', () => {
  it('invites the user to add a key and opens Settings', () => {
    const state = { ...createThomasDefaultState(), aiProviders: createThomasDefaultState().aiProviders.map((p) => ({ ...p, permissionGranted: false })) };
    const open = vi.fn();
    const { rerender } = render(<AiAssistantDrawer state={state} activeLabel="Home" onClose={vi.fn()} onOpenSettings={open} />);
    fireEvent.click(screen.getByText('Open Settings'));
    expect(open).toHaveBeenCalled();
    rerender(<AiAssistantDrawer state={state} activeLabel="Home" onClose={vi.fn()} />);
    expect(screen.getByText(/Add your OpenRouter key/)).toBeTruthy();
    expect(screen.queryByText('Open Settings')).toBeNull();
    rerender(<AiAssistantDrawer state={{ ...state, aiProviders: connectOpenRouter(state.aiProviders, 'k') }} activeLabel="Home" onClose={vi.fn()} />);
    expect(screen.queryByText(/Add your OpenRouter key/)).toBeNull();
  });

  it('tells the model the first name, date and local time', () => {
    const state = createThomasDefaultState();
    const text = buildContextPrompt({ ...state, profile: { ...state.profile, name: 'Ada Lovelace', timezone: 'Asia/Tokyo' } }, 'hi', []);
    expect(text).toContain('address them as Ada');
    expect(text).toMatch(/Now: \d{4}-\d{2}-\d{2}, .+ in their timezone/);
    expect(buildContextPrompt({ ...state, profile: { ...state.profile, name: '', timezone: 'Bad/Zone' } }, 'hi', [])).toContain('the user');
  });
});
