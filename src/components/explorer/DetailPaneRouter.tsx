import React from 'react';
import type { SupervisorState } from '../../types';
import {
  addGmailDigestItemInState, addMilestoneInState, addSaturdayReviewInState, addTimeBlockInState,
  deleteMilestoneInState, deleteTimeBlockInState, incrementQuotaInState, toggleGmailHandledInState,
  toggleMilestoneInState, toggleTimeBlockInState, updateMilestoneInState, updateProjectInState,
  updateQuotaInState, updateTimeBlockInState,
} from '../../services/supervisorState';
import { createDefaultDailySchedule } from '../../services/scheduler';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { syncMcpPermissionsForConnectedAi } from '../../services/mcpPermissions';
import { resolveWorkspaceCustomization } from '../../services/customization/mutators';
import type { ExplorerNodeTarget } from '../../services/explorerTree';
import { CommandRail } from '../CommandRail';
import { GoalProjectCard } from '../views/GoalProjectCard';
import { QuotasEditorCard } from '../views/QuotasEditorCard';
import { InboxView } from '../views/InboxView';
import { FocusCockpit } from '../focus/FocusCockpit';
import { HabitsView } from '../HabitsView';
import { JournalSearchView } from '../views/JournalSearchView';
import { StreakCard } from '../habits/StreakCard';
import { PlanTodayCard } from '../planner/PlanTodayCard';
import { SleepTimerView } from '../sleep/SleepTimerView';
import { SaturdayReport } from '../SaturdayReport';
import { SchedulerView } from '../SchedulerView';
import { ManualDayBlocksCard } from '../ManualDayBlocksCard';
import { SetupWizard } from '../SetupWizard';
import { EncryptedSyncCard } from '../sync/EncryptedSyncCard';
import { StandaloneBuilderCard } from '../StandaloneBuilderCard';
import { CustomizationStudio } from '../customization/CustomizationStudio';
import { OverviewSingleCard } from './OverviewSingleCard';
import { SingleAiProviderCard } from './SingleAiProviderCard';
import { SingleMcpCategoryCard } from './SingleMcpCategoryCard';
import { issueImporter } from '../../services/connectors/issueImporter';
import { McpPermissionsSingleCard } from './McpPermissionsSingleCard';

interface DetailPaneRouterProps {
  target: ExplorerNodeTarget;
  state: SupervisorState;
  focusMinutes: number;
  canInstallPwa: boolean;
  onSelectTarget: (t: ExplorerNodeTarget) => void;
  onChangeState: React.Dispatch<React.SetStateAction<SupervisorState>>;
  onAskAi?: (prompt: string) => void;
  onRunCheckInNow: () => void;
  onInstallPwa: () => void;
  onWizardDone: () => void;
  onPushGist: () => Promise<void>;
  onPullAndMergeGist: () => Promise<void>;
  onMergeLocalDiskFile: () => Promise<void>;
}

export const DetailPaneRouter: React.FC<DetailPaneRouterProps> = (props) => {
  const { target, state, focusMinutes, canInstallPwa, onSelectTarget, onChangeState, onAskAi, onRunCheckInNow, onInstallPwa, onWizardDone, onPushGist, onPullAndMergeGist, onMergeLocalDiskFile } = props;
  const custom = resolveWorkspaceCustomization(state);
  switch (target.kind) {
    case 'overview': return <OverviewSingleCard state={state} onSelectTarget={onSelectTarget} onAskAi={onAskAi} />;
    case 'rail': return <CommandRail state={state} onToggleTimeBlock={(id) => onChangeState((s) => toggleTimeBlockInState(s, id))} onToggleMilestone={(pid, mid) => onChangeState((s) => toggleMilestoneInState(s, pid, mid))} onUpdateTimeBlock={(id, p) => onChangeState((s) => updateTimeBlockInState(s, id, p))} onUpdateMilestone={(pid, mid, p) => onChangeState((s) => updateMilestoneInState(s, pid, mid, p))} />;
    case 'focus': return <FocusCockpit state={state} initialMinutes={focusMinutes} onChangeState={(next) => onChangeState(next)} />;
    case 'project': {
      const proj = state.projects.find((p) => p.id === target.projectId) ?? state.projects[0];
      return proj ? <GoalProjectCard proj={proj} onPatchProject={(p) => onChangeState((s) => updateProjectInState(s, proj.id, p))} onToggleMilestone={(m) => onChangeState((s) => toggleMilestoneInState(s, proj.id, m))} onPatchMilestone={(m, p) => onChangeState((s) => updateMilestoneInState(s, proj.id, m, p))} onDeleteMilestone={(m) => onChangeState((s) => deleteMilestoneInState(s, proj.id, m))} onAddMilestone={(t) => onChangeState((s) => addMilestoneInState(s, proj.id, t))} /> : null;
    }
    case 'quotas': return <QuotasEditorCard quotas={state.weeklyQuotas} onIncrement={(id) => onChangeState((s) => incrementQuotaInState(s, id))} onPatch={(id, p) => onChangeState((s) => updateQuotaInState(s, id, p))} />;
    case 'habits': return <><StreakCard state={state} /><HabitsView habits={state.habits} onChange={(habits) => onChangeState((s) => ({ ...s, habits }))} /></>;
    case 'journal': return <JournalSearchView state={state} onChangeState={onChangeState} onOpen={onSelectTarget} />;
    case 'sleep': return <SleepTimerView config={state.sleepTimer ?? createDefaultSleepTimer()} theme={state.theme} onChange={(sleepTimer) => onChangeState((s) => ({ ...s, sleepTimer }))} />;
    case 'scheduler': return <SchedulerView schedule={state.dailySchedule ?? createDefaultDailySchedule()} onChange={(dailySchedule) => onChangeState((s) => ({ ...s, dailySchedule }))} onRunNow={onRunCheckInNow} />;
    case 'day-blocks': return <><PlanTodayCard state={state} onAccept={(blocks) => onChangeState((s) => blocks.reduce(addTimeBlockInState, s))} /><ManualDayBlocksCard blocks={state.timeBlocks} onAdd={(b) => onChangeState((s) => addTimeBlockInState(s, b))} onUpdate={(id, p) => onChangeState((s) => updateTimeBlockInState(s, id, p))} onDelete={(id) => onChangeState((s) => deleteTimeBlockInState(s, id))} /></>;
    case 'saturday': return <SaturdayReport state={state} onAddReview={(rev) => onChangeState((s) => addSaturdayReviewInState(s, rev))} />;
    case 'ai-provider': return <SingleAiProviderCard state={state} providerId={target.providerId} onChangeProviders={(aiProviders) => onChangeState((s) => ({ ...s, aiProviders, mcpConnectors: syncMcpPermissionsForConnectedAi(aiProviders, s.mcpConnectors) }))} />;
    case 'mcp-permissions': return <McpPermissionsSingleCard providers={state.aiProviders} connectors={state.mcpConnectors} onChange={(mcpConnectors) => onChangeState((s) => ({ ...s, mcpConnectors }))} />;
    case 'mcp-category': return <SingleMcpCategoryCard key={target.category} category={target.category} connectors={state.mcpConnectors} onChange={(mcpConnectors) => onChangeState((s) => ({ ...s, mcpConnectors }))} onImportIssues={issueImporter(state, onChangeState)} />;
    case 'inbox': return <InboxView email={state.profile.email} items={state.gmailDigest} title={custom.labels.inboxLabel} priorityKeywords={custom.inboxPriorityKeywords} onToggleHandled={(id) => onChangeState((s) => toggleGmailHandledInState(s, id))} onAdd={(i) => onChangeState((s) => addGmailDigestItemInState(s, i))} />;
    case 'wizard': return <SetupWizard state={state} onApplyWizard={(patch) => onChangeState((s) => ({ ...s, ...patch }))} onFinish={onWizardDone} />;
    case 'customization': return <CustomizationStudio state={state} onChangeState={(next) => onChangeState(next)} />;
    case 'standalone': return <StandaloneBuilderCard state={state} canInstallPwa={canInstallPwa} onTriggerPwaInstall={onInstallPwa} />;
    case 'settings': return <EncryptedSyncCard config={state.gistSync ?? { gistId: '', githubToken: '', lastSyncedAt: null }} onChangeConfig={(gistSync) => onChangeState((s) => ({ ...s, gistSync }))} onPushGist={onPushGist} onPullAndMergeGist={onPullAndMergeGist} onMergeLocalDiskFile={onMergeLocalDiskFile} />;
  }
};
