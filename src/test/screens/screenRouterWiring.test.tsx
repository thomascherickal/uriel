import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ScreenKey, SupervisorState } from '../../types';
import { createThomasDefaultState } from '../../data/presets';

import { seen } from './routerHarness';
import { AppScreenRouter } from '../../components/shell/AppScreenRouter';

const base = createThomasDefaultState();
const proj = base.projects[0];
const ms = proj.milestones[0];
const block = base.timeBlocks[0];
/** Plausible arguments for each callback name, so every updater runs against real state. */
const ARGS: Record<string, unknown[]> = {
  onToggleTimeBlock: [block.id], onToggleMilestone: [proj.id, ms.id], onUpdateTimeBlock: [block.id, { title: 'x' }],
  onUpdateMilestone: [proj.id, ms.id, { title: 'y' }], onIncrementQuota: [base.weeklyQuotas[0].id], onPatchProject: [{ name: 'P' }],
  onPatchMilestone: [ms.id, { title: 'z' }], onDeleteMilestone: [ms.id], onAddMilestone: ['New milestone'],
  onIncrement: [base.weeklyQuotas[0].id], onPatch: [base.weeklyQuotas[0].id, { label: 'Q' }], onChange: [[]],
  onToggleHandled: [base.gmailDigest[0].id], onAdd: [{ subject: 's', from: 'f', actionRequired: 'a' }],
  onChangeProviders: [base.aiProviders], onAddReview: [{ weekOf: '2026-12-19', wins: '', misses: '', nextWeekFocus: '', scores: {} }],
  onAddTimeBlock: [{ ...block, id: 'tb-new' }], onDeleteTimeBlock: [block.id], onApplyWizard: [{ theme: 'light' }],
};

function exercise(screen: ScreenKey, state: SupervisorState = base) {
  for (const k of Object.keys(seen)) delete seen[k];
  const updates: SupervisorState[] = [];
  const onChangeState = vi.fn((u: unknown) => { updates.push(typeof u === 'function' ? (u as (s: SupervisorState) => SupervisorState)(state) : u as SupervisorState); });
  const fns = { onNavigate: vi.fn(), onRunCheckInNow: vi.fn(), onInstallPwa: vi.fn(), onWizardDone: vi.fn(), onPushGist: vi.fn(), onPullAndMergeGist: vi.fn(), onMergeLocalDiskFile: vi.fn() };
  render(<AppScreenRouter screen={screen} state={state} focusMinutes={25} canInstallPwa onChangeState={onChangeState} {...fns} />);
  for (const p of Object.values(seen)) {
    for (const [name, fn] of Object.entries(p)) if (typeof fn === 'function' && !(name in fns)) (fn as (...a: unknown[]) => void)(...(ARGS[name] ?? [base]));
  }
  return { updates, seen: { ...seen } };
}

describe('AppScreenRouter wiring', () => {
  it.each(['command', 'focus', 'goals', 'habits', 'sleep', 'inbox', 'mcp', 'ai', 'saturday', 'scheduler', 'wizard', 'settings'] as ScreenKey[])('routes %s and applies every state update', (screen) => {
    const { updates, seen: shown } = exercise(screen);
    expect(Object.keys(shown).length).toBeGreaterThan(0);
    for (const u of updates) expect(u.projects).toBeDefined();
  });

  it('hides the command rail when the widget is off and defaults a missing sleep timer', () => {
    const noRail = { ...base, profile: { ...base.profile, customWidgets: { ...base.profile.customWidgets, showCommandRail: false } } };
    expect(exercise('command', noRail).seen.CommandRail).toBeUndefined();
    const { seen: shown } = exercise('sleep', { ...base, sleepTimer: undefined });
    expect((shown.SleepTimerView.config as { bedtimeStart: string }).bedtimeStart).toBe('22:30');
  });
});
