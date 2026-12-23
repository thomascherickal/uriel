import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState, ROLE_PRESETS, PRESET_CATEGORIES } from '../../../data/presets';
import { PhaseIdentity } from '../../../components/wizard/PhaseIdentity';
import { PhaseMcpAndAi } from '../../../components/wizard/PhaseMcpAndAi';
import { Phase4TimeBlocksSubEditor } from '../../../components/wizard/Phase4TimeBlocksSubEditor';
import { clickEach } from '../exerciser';

const state = createThomasDefaultState();

describe('PhaseIdentity', () => {
  it('filters by search and category, toggles roles, clears and edits the profile', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn(); const onClear = vi.fn(); const onProfile = vi.fn();
    const first = ROLE_PRESETS[0];
    const { rerender, container } = render(<PhaseIdentity profile={state.profile} selectedPresetIds={[]} onTogglePreset={onToggle} onClearPresets={onClear} onChangeProfile={onProfile} />);
    await user.type(screen.getByPlaceholderText(/Search/), first.label.toLowerCase());
    expect(screen.getAllByText(first.label).length).toBeGreaterThan(0);
    await user.clear(screen.getByPlaceholderText(/Search/));
    await user.type(screen.getByPlaceholderText(/Search/), first.tagline.toLowerCase().slice(0, 12));
    await user.clear(screen.getByPlaceholderText(/Search/));
    await user.type(screen.getByPlaceholderText(/Search/), first.roleTitle.toLowerCase());
    await user.clear(screen.getByPlaceholderText(/Search/));
    await user.type(screen.getByPlaceholderText(/Search/), 'zzzz-no-match');
    expect(screen.getByText(/0 Shown/)).toBeInTheDocument();
    await user.clear(screen.getByPlaceholderText(/Search/));
    const cat = PRESET_CATEGORIES[0];
    await user.click(screen.getByRole('button', { name: cat }));
    await user.click(screen.getByRole('button', { name: PRESET_CATEGORIES[1] }));
    await user.click(screen.getByRole('button', { name: cat }));
    await user.click(screen.getByRole('button', { name: 'All' }));
    await user.click(container.querySelector('.grid-3 button') as Element);
    expect(onToggle).toHaveBeenCalled();
    for (const input of container.querySelectorAll('.grid-2 input')) fireEvent.change(input, { target: { value: input.getAttribute('type') === 'time' ? '08:00' : 'zed' } });
    expect(onProfile).toHaveBeenCalledTimes(6);
    rerender(<PhaseIdentity profile={state.profile} selectedPresetIds={[first.id, 'ghost' as never]} onTogglePreset={onToggle} onClearPresets={onClear} onChangeProfile={onProfile} />);
    expect(container.querySelector('pre')?.textContent).toContain(first.detailedBrief.slice(0, 20));
    await user.click(screen.getByRole('button', { name: /Clear All/ }));
    expect(onClear).toHaveBeenCalled();
    await clickEach(user, container.querySelectorAll('.pill-brass[type=button]'));
    rerender(<PhaseIdentity profile={state.profile} selectedPresetIds={['ghost' as never]} onTogglePreset={onToggle} onClearPresets={onClear} onChangeProfile={onProfile} />);
    expect(screen.queryByText(/Clear All/)).toBeInTheDocument();
  });
});

describe('PhaseMcpAndAi', () => {
  const common = { connectors: state.mcpConnectors.slice(0, 3), mcpIds: [state.mcpConnectors[0].id], aiProviders: state.aiProviders.slice(0, 3), aiSetup: {} as Record<string, string>, profile: state.profile };

  it('toggles MCP tools on step 4', async () => {
    const user = userEvent.setup(); const onToggleMcp = vi.fn();
    render(<PhaseMcpAndAi {...common} step={4} onToggleMcp={onToggleMcp} onChangeAi={vi.fn()} onChangePersona={vi.fn()} />);
    await clickEach(user, screen.getAllByRole('button'));
    expect(onToggleMcp).toHaveBeenCalledTimes(3);
  });

  it('asks for an API key per cloud AI, an endpoint per local model, and sets the persona on step 5', async () => {
    const user = userEvent.setup(); const k = vi.fn(); const c = vi.fn();
    const aiProviders = [state.aiProviders.find((p) => p.id === 'claude')!, state.aiProviders.find((p) => p.id === 'ollama')!];
    render(<PhaseMcpAndAi {...common} aiProviders={aiProviders} aiSetup={{ claude: 'sk-x' }} step={5} onToggleMcp={vi.fn()} onChangeAi={k} onChangePersona={c} />);
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
    expect(screen.getByLabelText('Claude API key')).toHaveValue('sk-x');
    await user.type(screen.getByLabelText('Claude API key'), 'y');
    await user.type(screen.getByLabelText('Ollama (Local) endpoint'), 'h');
    expect(k.mock.calls).toEqual([['claude', 'sk-xy'], ['ollama', 'h']]);
    await user.selectOptions(screen.getByRole('combobox'), 'commander');
    expect(c).toHaveBeenCalledWith('commander');
  });
});

describe('Phase4TimeBlocksSubEditor defaults', () => {
  it('shows the 16:00 review default when none is configured', () => {
    const noReview = { ...state.dailySchedule, reviewTimeOfDay: undefined };
    render(<Phase4TimeBlocksSubEditor timeBlocks={[]} workStart="09:00" dailySchedule={noReview} sleepTimer={state.sleepTimer!}
      onTimeBlocks={vi.fn()} onDailySchedule={vi.fn()} onSleepTimer={vi.fn()} />);
    expect(screen.getByLabelText('Wizard review time')).toHaveValue('16:00');
  });
});
