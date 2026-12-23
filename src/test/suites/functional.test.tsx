import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../../data/presets';
import { SchedulerView } from '../../components/SchedulerView';
import { SleepTimerView } from '../../components/sleep/SleepTimerView';
import { McpHub } from '../../components/McpHub';
import { AiHub } from '../../components/AiHub';
import { createDefaultSleepTimer } from '../../services/sleepTimer';

describe('Functional Tests — Feature Workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline-catalog-fallback')));
  });

  it('adds and deletes manual day time blocks without Google Calendar', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onAdd = vi.fn();
    const onDelete = vi.fn();
    render(
      <SchedulerView
        schedule={state.dailySchedule} timeBlocks={state.timeBlocks}
        onChange={vi.fn()} onAddTimeBlock={onAdd} onUpdateTimeBlock={vi.fn()} onDeleteTimeBlock={onDelete} onRunNow={vi.fn()}
      />
    );
    await user.type(screen.getByPlaceholderText(/Book Editing Sprint/i), 'Deep Rust Sprint');
    const addButtons = screen.getAllByRole('button');
    const plusBtn = addButtons.find((b) => b.className.includes('btn-primary') && !b.textContent?.trim());
    if (plusBtn) await user.click(plusBtn);
    expect(onAdd).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: `Delete ${state.timeBlocks[0].title}` }));
    expect(onDelete).toHaveBeenCalledWith(state.timeBlocks[0].id);
  });

  it('customizes Sleep Timer window, style, and wind-down checklist', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SleepTimerView config={createDefaultSleepTimer()} onChange={onChange} />);
    await user.selectOptions(screen.getByLabelText(/Gentle Reminder Style/i), 'breathing-cue');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ gentleStyle: 'breathing-cue' }));

    await user.click(screen.getByRole('checkbox', { name: /Toggle Wrap up active tabs/i }));
    expect(onChange).toHaveBeenCalled();
  });

  it('searches 108 MCP connectors in nested tree/tables and runs AI Hub briefing via OpenRouter', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    render(<McpHub connectors={state.mcpConnectors} aiProviders={state.aiProviders} onChange={vi.fn()} />);
    await user.type(screen.getByPlaceholderText(/Search 108 MCP connectors/i), 'Snowflake');
    expect(screen.getAllByText(/Snowflake/i).length).toBeGreaterThanOrEqual(1);

    const withOpenRouter = {
      ...state,
      aiProviders: state.aiProviders.map((p) => (p.id === 'openrouter' ? { ...p, permissionGranted: true } : p)),
    };
    render(<AiHub state={withOpenRouter} onChangeProviders={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /OpenRouter/i }));
    await user.selectOptions(screen.getByRole('combobox', { name: /Latest Model/i }), 'deepseek/deepseek-v4-pro');
    await user.click(screen.getByRole('button', { name: /Run Briefing with OpenRouter/i }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/OpenRouter has no API key/);
    expect(screen.queryByText(/Executive Briefing/i)).toBeNull();
  });
});
