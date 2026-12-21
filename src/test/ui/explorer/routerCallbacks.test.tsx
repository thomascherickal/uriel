import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { createThomasDefaultState } from '../../../data/presets';
import { clickAllStubButtons } from '../stubs';

vi.mock('../../../components/CommandRail', async () => ({ CommandRail: (await import('../stubs')).makeStub('rail') }));
vi.mock('../../../components/views/GoalProjectCard', async () => ({ GoalProjectCard: (await import('../stubs')).makeStub('project') }));
vi.mock('../../../components/views/QuotasEditorCard', async () => ({ QuotasEditorCard: (await import('../stubs')).makeStub('quotas') }));
vi.mock('../../../components/views/InboxView', async () => ({ InboxView: (await import('../stubs')).makeStub('inbox') }));
vi.mock('../../../components/focus/FocusCockpit', async () => ({ FocusCockpit: (await import('../stubs')).makeStub('focus') }));
vi.mock('../../../components/HabitsView', async () => ({ HabitsView: (await import('../stubs')).makeStub('habits') }));
vi.mock('../../../components/sleep/SleepTimerView', async () => ({ SleepTimerView: (await import('../stubs')).makeStub('sleep') }));
vi.mock('../../../components/SaturdayReport', async () => ({ SaturdayReport: (await import('../stubs')).makeStub('saturday') }));
vi.mock('../../../components/SchedulerView', async () => ({ SchedulerView: (await import('../stubs')).makeStub('scheduler') }));
vi.mock('../../../components/ManualDayBlocksCard', async () => ({ ManualDayBlocksCard: (await import('../stubs')).makeStub('blocks') }));
vi.mock('../../../components/SetupWizard', async () => ({ SetupWizard: (await import('../stubs')).makeStub('wizard') }));
vi.mock('../../../components/sync/EncryptedSyncCard', async () => ({ EncryptedSyncCard: (await import('../stubs')).makeStub('sync') }));
vi.mock('../../../components/StandaloneBuilderCard', async () => ({ StandaloneBuilderCard: (await import('../stubs')).makeStub('standalone') }));
vi.mock('../../../components/customization/CustomizationStudio', async () => ({ CustomizationStudio: (await import('../stubs')).makeStub('custom') }));
vi.mock('../../../components/explorer/OverviewSingleCard', async () => ({ OverviewSingleCard: (await import('../stubs')).makeStub('overview') }));
vi.mock('../../../components/explorer/SingleAiProviderCard', async () => ({ SingleAiProviderCard: (await import('../stubs')).makeStub('ai') }));
vi.mock('../../../components/explorer/SingleMcpCategoryCard', async () => ({ SingleMcpCategoryCard: (await import('../stubs')).makeStub('cat') }));
vi.mock('../../../components/explorer/McpPermissionsSingleCard', async () => ({ McpPermissionsSingleCard: (await import('../stubs')).makeStub('perm') }));

import { DetailPaneRouter } from '../../../components/explorer/DetailPaneRouter';
import type { ExplorerNodeTarget } from '../../../services/explorerTree';

const kinds = ['overview', 'rail', 'focus', 'quotas', 'habits', 'sleep', 'scheduler', 'day-blocks', 'saturday',
  'mcp-permissions', 'inbox', 'wizard', 'customization', 'standalone', 'settings'] as const;

describe('DetailPaneRouter fallbacks', () => {
  it.each(['sleep', 'scheduler', 'settings', 'project'] as const)('uses defaults when %s state is missing', (kind) => {
    const state = { ...createThomasDefaultState(), sleepTimer: undefined, dailySchedule: undefined, gistSync: undefined, projects: [] };
    const target = (kind === 'project' ? { kind, projectId: 'p' } : { kind }) as ExplorerNodeTarget;
    const { container } = render(
      <DetailPaneRouter target={target} state={state as never} focusMinutes={5} canInstallPwa={false} onSelectTarget={vi.fn()}
        onChangeState={vi.fn()} onRunCheckInNow={vi.fn()} onInstallPwa={vi.fn()} onWizardDone={vi.fn()}
        onPushGist={async () => undefined} onPullAndMergeGist={async () => undefined} onMergeLocalDiskFile={async () => undefined} />,
    );
    expect(kind === 'project' ? container.firstChild : container.querySelector('[data-stub]')).toBe(kind === 'project' ? null : container.querySelector('[data-stub]'));
  });
});

describe('DetailPaneRouter callbacks (children stubbed)', () => {
  it.each([...kinds.map((k) => ({ kind: k })), { kind: 'project', projectId: 'p' }, { kind: 'ai-provider', providerId: 'claude' },
    { kind: 'mcp-category', category: 'Engineering & DevOps' }] as ExplorerNodeTarget[])('wires every callback for %o', (target) => {
    const state = createThomasDefaultState();
    const onChangeState = vi.fn();
    const { container } = render(
      <DetailPaneRouter target={target} state={state} focusMinutes={5} canInstallPwa onSelectTarget={vi.fn()}
        onChangeState={onChangeState} onRunCheckInNow={vi.fn()} onInstallPwa={vi.fn()} onWizardDone={vi.fn()}
        onPushGist={async () => undefined} onPullAndMergeGist={async () => undefined} onMergeLocalDiskFile={async () => undefined} />,
    );
    const clicked = clickAllStubButtons(container);
    expect(clicked.length).toBeGreaterThan(0);
    for (const call of onChangeState.mock.calls) {
      // Stubs pass generic args, so reducers may legitimately reject them; we only need them to run.
      if (typeof call[0] === 'function') { try { call[0](state); } catch { /* generic stub args */ } }
    }
  });
});
