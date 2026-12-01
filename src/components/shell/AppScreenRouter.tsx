import React from 'react';
import type { ScreenKey, SupervisorState } from '../../types';
import {
  addGmailDigestItemInState, addMilestoneInState, addSaturdayReviewInState, addTimeBlockInState,
  deleteMilestoneInState, deleteTimeBlockInState, incrementQuotaInState, toggleGmailHandledInState,
  toggleMilestoneInState, toggleTimeBlockInState, updateMilestoneInState, updateProjectInState,
  updateQuotaInState, updateTimeBlockInState,
} from '../../services/supervisorState';
import { createDefaultDailySchedule } from '../../services/scheduler';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { syncMcpPermissionsForConnectedAi } from '../../services/mcpPermissions';
import { CommandRail } from '../CommandRail';
import { CommandDashboard } from '../views/CommandDashboard';
import { GoalProjectCard } from '../views/GoalProjectCard';
import { QuotasEditorCard } from '../views/QuotasEditorCard';
import { InboxView } from '../views/InboxView';
import { SettingsView } from '../views/SettingsView';
import { FocusCockpit } from '../focus/FocusCockpit';
import { HabitsView } from '../HabitsView';
import { SleepTimerView } from '../sleep/SleepTimerView';
import { McpHub } from '../McpHub';
import { AiHub } from '../AiHub';
import { SaturdayReport } from '../SaturdayReport';
import { SchedulerView } from '../SchedulerView';
import { SetupWizard } from '../SetupWizard';

interface AppScreenRouterProps {
  screen: ScreenKey;
  state: SupervisorState;
  focusMinutes: number;
  canInstallPwa: boolean;
  onNavigate: (s: ScreenKey) => void;
  onChangeState: React.Dispatch<React.SetStateAction<SupervisorState>>;
  onRunCheckInNow: () => void;
  onInstallPwa: () => void;
  onWizardDone: () => void;
  onPushGist: () => Promise<void>;
  onPullAndMergeGist: () => Promise<void>;
  onMergeLocalDiskFile: () => Promise<void>;
}

export const AppScreenRouter: React.FC<AppScreenRouterProps> = (props) => {
  const { screen, state, focusMinutes, canInstallPwa, onNavigate, onChangeState, onRunCheckInNow, onInstallPwa, onWizardDone, onPushGist, onPullAndMergeGist, onMergeLocalDiskFile } = props;
  if (screen === 'command') {
    return (
      <>
        {state.profile.customWidgets.showCommandRail && (
          <CommandRail state={state} onToggleTimeBlock={(id) => onChangeState((s) => toggleTimeBlockInState(s, id))} onToggleMilestone={(pid, mid) => onChangeState((s) => toggleMilestoneInState(s, pid, mid))} onUpdateTimeBlock={(id, patch) => onChangeState((s) => updateTimeBlockInState(s, id, patch))} onUpdateMilestone={(pid, mid, patch) => onChangeState((s) => updateMilestoneInState(s, pid, mid, patch))} />
        )}
        <CommandDashboard state={state} onToggleMilestone={(pid, mid) => onChangeState((s) => toggleMilestoneInState(s, pid, mid))} onIncrementQuota={(qid) => onChangeState((s) => incrementQuotaInState(s, qid))} onNavigate={onNavigate} />
      </>
    );
  }
  if (screen === 'focus') return <FocusCockpit state={state} initialMinutes={focusMinutes} onChangeState={(next) => onChangeState(next)} />;
  if (screen === 'goals') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {state.projects.map((proj) => (
          <GoalProjectCard key={proj.id} proj={proj} onPatchProject={(p) => onChangeState((s) => updateProjectInState(s, proj.id, p))} onToggleMilestone={(m) => onChangeState((s) => toggleMilestoneInState(s, proj.id, m))} onPatchMilestone={(m, p) => onChangeState((s) => updateMilestoneInState(s, proj.id, m, p))} onDeleteMilestone={(m) => onChangeState((s) => deleteMilestoneInState(s, proj.id, m))} onAddMilestone={(t) => onChangeState((s) => addMilestoneInState(s, proj.id, t))} />
        ))}
        <QuotasEditorCard quotas={state.weeklyQuotas} onIncrement={(id) => onChangeState((s) => incrementQuotaInState(s, id))} onPatch={(id, p) => onChangeState((s) => updateQuotaInState(s, id, p))} />
      </div>
    );
  }
  if (screen === 'habits') return <HabitsView habits={state.habits} onChange={(habits) => onChangeState((s) => ({ ...s, habits }))} />;
  if (screen === 'sleep') return <SleepTimerView config={state.sleepTimer ?? createDefaultSleepTimer()} theme={state.theme} onChange={(sleepTimer) => onChangeState((s) => ({ ...s, sleepTimer }))} />;
  if (screen === 'inbox') return <InboxView email={state.profile.email} items={state.gmailDigest} onToggleHandled={(id) => onChangeState((s) => toggleGmailHandledInState(s, id))} onAdd={(i) => onChangeState((s) => addGmailDigestItemInState(s, i))} />;
  if (screen === 'mcp') return <McpHub connectors={state.mcpConnectors} aiProviders={state.aiProviders} onChange={(mcpConnectors) => onChangeState((s) => ({ ...s, mcpConnectors }))} />;
  if (screen === 'ai') return <AiHub state={state} onChangeProviders={(aiProviders) => onChangeState((s) => ({ ...s, aiProviders, mcpConnectors: syncMcpPermissionsForConnectedAi(aiProviders, s.mcpConnectors) }))} />;
  if (screen === 'saturday') return <SaturdayReport state={state} onAddReview={(rev) => onChangeState((s) => addSaturdayReviewInState(s, rev))} />;
  if (screen === 'scheduler') {
    return (
      <SchedulerView
        schedule={state.dailySchedule ?? createDefaultDailySchedule()}
        timeBlocks={state.timeBlocks}
        onChange={(dailySchedule) => onChangeState((s) => ({ ...s, dailySchedule }))}
        onAddTimeBlock={(b) => onChangeState((s) => addTimeBlockInState(s, b))}
        onUpdateTimeBlock={(id, p) => onChangeState((s) => updateTimeBlockInState(s, id, p))}
        onDeleteTimeBlock={(id) => onChangeState((s) => deleteTimeBlockInState(s, id))}
        onRunNow={onRunCheckInNow}
      />
    );
  }
  if (screen === 'wizard') return <SetupWizard state={state} onApplyWizard={(patch) => onChangeState((s) => ({ ...s, ...patch }))} onFinish={onWizardDone} />;
  return <SettingsView state={state} canInstallPwa={canInstallPwa} onTriggerPwaInstall={onInstallPwa} onChangeState={onChangeState} onPushGist={onPushGist} onPullAndMergeGist={onPullAndMergeGist} onMergeLocalDiskFile={onMergeLocalDiskFile} />;
};
