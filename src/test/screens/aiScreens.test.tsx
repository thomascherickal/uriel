import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';

const ai = vi.hoisted(() => ({ run: vi.fn(), ask: vi.fn() }));
vi.mock('../../lib/aiClient', async (orig) => ({
  ...(await orig<typeof import('../../lib/aiClient')>()),
  autoPopulateAllProviderModels: vi.fn().mockResolvedValue([]),
  runSupervisorBriefing: ai.run,
}));
vi.mock('../../lib/ai/assistant', async (orig) => ({ ...(await orig<typeof import('../../lib/ai/assistant')>()), askAiAssistant: ai.ask }));
vi.mock('../../components/voice/VoiceDictationButton', () => ({
  VoiceDictationButton: ({ onTranscript, label }: { onTranscript: (t: string) => void; label: string }) => <button type="button" onClick={() => onTranscript('spoken')}>{label}</button>,
}));
import { AiHub } from '../../components/AiHub';
import { AiAssistantDrawer } from '../../components/assistant/AiAssistantDrawer';
import { CommandPaletteModal } from '../../components/command/CommandPaletteModal';
import { DailyCheckInModal } from '../../components/DailyCheckInModal';

const base = createThomasDefaultState();
const promptBox = (c: HTMLElement) => Array.from(c.querySelectorAll('textarea')).at(-1)!;
beforeEach(() => { ai.run.mockReset(); ai.ask.mockReset(); });

describe('AiHub', () => {
  it('skips blank prompts, reports errors and falls back to the first provider', async () => {
    const { container, rerender } = render(<AiHub state={base} onChangeProviders={vi.fn()} />);
    fireEvent.change(promptBox(container), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /Run Briefing/ }));
    expect(ai.run).not.toHaveBeenCalled();
    fireEvent.change(promptBox(container), { target: { value: 'Brief me' } });
    ai.run.mockRejectedValueOnce(new Error('Rate limited'));
    fireEvent.click(screen.getByRole('button', { name: /Run Briefing/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Rate limited');
    ai.run.mockRejectedValueOnce('boom');
    fireEvent.click(screen.getByRole('button', { name: /Run Briefing/ }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('AI request failed.'));
    rerender(<AiHub state={{ ...base, aiProviders: base.aiProviders.slice(1) }} onChangeProviders={vi.fn()} />);
    expect(screen.getByRole('button', { name: new RegExp(`Run Briefing with ${base.aiProviders[1].name}`) })).toBeInTheDocument();
  });
});

describe('AiAssistantDrawer', () => {
  it('ignores input while busy, appends dictation and labels unnamed replies', async () => {
    let resolve!: (v: { summary: string }) => void;
    ai.ask.mockImplementationOnce(() => new Promise((r) => { resolve = r; }));
    const { container } = render(<AiAssistantDrawer state={base} activeLabel="Dashboard" onClose={vi.fn()} />);
    const quick = container.querySelectorAll('button.btn-sm[style*="flex-start"]')[0] as HTMLElement;
    fireEvent.click(quick);
    fireEvent.click(screen.getByRole('button', { name: 'Dictate question' }));
    fireEvent.click(screen.getByRole('button', { name: 'Dictate question' }));
    expect(screen.getByPlaceholderText(/Ask AI Assistant/)).toHaveValue('spoken spoken');
    fireEvent.submit(container.querySelector('form')!);
    expect(ai.ask).toHaveBeenCalledTimes(1);
    resolve({ summary: 'Done.' });
    expect(await screen.findByText('AI Assistant')).toBeInTheDocument();
  });
});

describe('CommandPaletteModal', () => {
  it('fills from dictation and drops unknown input without an AI handler', () => {
    const onExec = vi.fn(); const onClose = vi.fn();
    const { container } = render(<CommandPaletteModal onExecute={onExec} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Dictate command' }));
    expect(screen.getByPlaceholderText(/Type:/)).toHaveValue('spoken');
    fireEvent.submit(container.querySelector('form')!);
    expect(onExec).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('DailyCheckInModal', () => {
  it('submits the typed progress note', () => {
    const onComplete = vi.fn();
    const { container } = render(<DailyCheckInModal scheduledTime="10:00" snoozeMinutes={15} projects={base.projects} quotas={base.weeklyQuotas} habits={base.habits} onComplete={onComplete} onSnooze={vi.fn()} onDismiss={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Daily Progress Note'), { target: { value: 'Shipped v1' } });
    fireEvent.submit(container.querySelector('form')!);
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ summary: 'Shipped v1' }));
  });
});
