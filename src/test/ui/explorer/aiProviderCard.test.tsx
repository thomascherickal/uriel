import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../../../data/presets';

const m = vi.hoisted(() => ({ fetchModels: vi.fn(), run: vi.fn() }));
vi.mock('../../../lib/aiClient', async (orig) => ({
  ...(await orig<object>()), fetchLatestModelsForProvider: m.fetchModels, runSupervisorBriefing: m.run,
}));

import { SingleAiProviderCard } from '../../../components/explorer/SingleAiProviderCard';

function deferred() {
  const out = { promise: undefined as unknown as Promise<{ models: string[] }>, resolve: (_v: { models: string[] }) => undefined as void };
  out.promise = new Promise((r) => { out.resolve = r; });
  return out;
}

describe('SingleAiProviderCard', () => {
  it('does not rewrite providers when the fetched models are unchanged', async () => {
    const state = createThomasDefaultState();
    state.aiProviders = state.aiProviders.map((p, i) => (i === 0 ? { ...p, availableModels: undefined } : p));
    m.fetchModels.mockResolvedValue({ models: [] });
    const onChange = vi.fn();
    render(<SingleAiProviderCard state={state} providerId={state.aiProviders[0].id} onChangeProviders={onChange} />);
    await waitFor(() => expect(m.fetchModels).toHaveBeenCalled());
    await Promise.resolve();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('ignores model results that arrive after unmount', async () => {
    const late = deferred();
    m.fetchModels.mockReturnValue(late.promise);
    const onChange = vi.fn();
    const { unmount } = render(<SingleAiProviderCard state={createThomasDefaultState()} providerId="claude" onChangeProviders={onChange} />);
    unmount(); late.resolve({ models: ['late'] });
    await Promise.resolve();
    expect(onChange).not.toHaveBeenCalled();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    m.fetchModels.mockResolvedValue({ models: ['m-new'] });
    m.run.mockResolvedValue({ summary: 'Briefing text', generatedAt: 'T' });
  });

  it('auto-populates models, refreshes, runs briefings, and reports errors', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onChange = vi.fn();
    const { rerender } = render(<SingleAiProviderCard state={state} providerId="claude" onChangeProviders={onChange} />);
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange.mock.calls[0][0][0].availableModels).toEqual(['m-new']);
    onChange.mockClear();
    await user.click(screen.getByRole('button', { name: /Refresh/i }));
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    await user.click(screen.getByRole('button', { name: /Run Briefing/i }));
    expect(await screen.findByText('Briefing text')).toBeInTheDocument();
    m.run.mockRejectedValueOnce(new Error('nope'));
    await user.click(screen.getByRole('button', { name: /Run Briefing/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('nope');
    m.run.mockRejectedValueOnce('str');
    await user.click(screen.getByRole('button', { name: /Run Briefing/i }));
    expect(await screen.findByText('AI request failed.')).toBeInTheDocument();
    await user.clear(screen.getByDisplayValue(/non-negotiable milestones/));
    await user.click(screen.getByRole('button', { name: /Run Briefing/i }));
    expect(m.run).toHaveBeenCalledTimes(3);
    const model = state.aiProviders[0];
    m.fetchModels.mockResolvedValue({ models: model.availableModels ?? [] });
    rerender(<SingleAiProviderCard state={state} providerId={'nonexistent' as never} onChangeProviders={onChange} />);
    await user.click(screen.getByRole('button', { name: /Default/i }));
    expect(onChange).toHaveBeenCalled();
  });
});
