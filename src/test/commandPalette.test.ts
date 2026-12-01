import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import { parseCommandInput } from '../services/commandParser';
import { executeCommandAction } from '../services/commandExecutor';

describe('commandParser & commandExecutor', () => {
  it('parses all supported offline natural-language commands', () => {
    expect(parseCommandInput('')).toMatchObject({ type: 'unknown' });
    expect(parseCommandInput('toggle theme')).toMatchObject({ type: 'toggle-theme' });
    expect(parseCommandInput('save vault')).toMatchObject({ type: 'save-vault' });
    expect(parseCommandInput('go mcp')).toMatchObject({ type: 'navigate', screen: 'mcp' });
    expect(parseCommandInput('+150 skips')).toMatchObject({ type: 'log-skips', amount: 150 });
    expect(parseCommandInput('violin 45m')).toMatchObject({ type: 'log-violin', minutes: 45 });
    expect(parseCommandInput('ship app')).toMatchObject({ type: 'ship-quota', keyword: 'app' });
    expect(parseCommandInput('add milestone Final proof due 2026-12-20')).toMatchObject({
      type: 'add-milestone',
      title: 'Final proof',
      dueDate: '2026-12-20',
    });
    expect(parseCommandInput('add milestone Quick task')).toMatchObject({
      type: 'add-milestone',
      title: 'Quick task',
      dueDate: undefined,
    });
    expect(parseCommandInput('focus 30m')).toMatchObject({ type: 'start-focus', minutes: 30 });
    expect(parseCommandInput('unknown gibberish')).toMatchObject({ type: 'unknown' });
  });

  it('executes every command action cleanly against SupervisorState', () => {
    const state = createThomasDefaultState();

    expect(executeCommandAction(state, parseCommandInput('go focus')).navigateTo).toBe('focus');
    expect(executeCommandAction(state, parseCommandInput('theme')).nextState.theme).toBe('light');
    expect(
      executeCommandAction({ ...state, theme: 'light' }, parseCommandInput('theme')).nextState.theme
    ).toBe('dark');
    expect(executeCommandAction(state, parseCommandInput('save')).triggerSave).toBe(true);

    const skipsRes = executeCommandAction(state, parseCommandInput('+150 skips'));
    expect(skipsRes.nextState.habits[0].currentValue).toBe(300);

    const violinRes = executeCommandAction(state, parseCommandInput('violin 45m'));
    expect(violinRes.nextState.habits.find((h) => h.id === 'hab-violin')?.currentValue).toBe(45);

    const shipRes = executeCommandAction(state, parseCommandInput('ship app'));
    expect(shipRes.nextState.weeklyQuotas[0].completedThisWeek).toBe(1);
    expect(
      executeCommandAction({ ...state, weeklyQuotas: [] }, parseCommandInput('ship article')).message
    ).toContain('No quota');

    const msRes = executeCommandAction(state, parseCommandInput('add milestone Cover due 2026-12-22'));
    expect(msRes.nextState.projects[0].milestones.at(-1)?.dueDate).toBe('2026-12-22');
    expect(executeCommandAction(state, parseCommandInput('add milestone Plain')).navigateTo).toBe('goals');
    expect(
      executeCommandAction({ ...state, projects: [] }, parseCommandInput('add milestone X')).message
    ).toContain('No anchor project');

    expect(executeCommandAction(state, parseCommandInput('focus 25m')).focusMinutes).toBe(25);
    expect(executeCommandAction(state, parseCommandInput('noop')).nextState).toBe(state);
  });
});
