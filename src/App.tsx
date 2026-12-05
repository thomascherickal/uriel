import React, { useCallback, useEffect, useState } from 'react';
import type { ScreenKey, SupervisorState } from './types';
import { createBlankSupervisorState, createThomasDefaultState } from './data/presets';
import { createDefaultDailySchedule, recordCheckInCompletion, recordDailyReviewCompletion, snoozeSchedule } from './services/scheduler';
import { acknowledgeSleepReminder, createDefaultSleepTimer, snoozeSleepReminder } from './services/sleepTimer';
import { syncGlobalTimings } from './services/timingSync';
import { resolveWorkspaceCustomization } from './services/customization/mutators';
import { getLabelForTarget, getSliceKeyForTarget, resolveTargetForScreen, type ExplorerNodeTarget } from './services/explorerTree';
import { createVaultActionHandlers } from './hooks/useVaultActions';
import { useVaultReload } from './hooks/useVaultReload';
import { useRhythmTimers } from './hooks/useRhythmTimers';
import { useAssistantAndVoice } from './hooks/useAssistantAndVoice';
import { PaywallLogin } from './components/PaywallLogin';
import { VaultReloadModal } from './components/VaultReloadModal';
import { ScreenPersistenceBar } from './components/ScreenPersistenceBar';
import { DailyCheckInModal } from './components/DailyCheckInModal';
import { CommandPaletteModal } from './components/command/CommandPaletteModal';
import { AiAssistantDrawer } from './components/assistant/AiAssistantDrawer';
import { TopbarActions } from './components/shell/TopbarActions';
import { BrandCompassIcon } from './components/common/BrandCompassIcon';
import { SleepReminderBanner } from './components/sleep/SleepReminderBanner';
import { ProjectExplorer } from './components/explorer/ProjectExplorer';
import { DetailPaneRouter } from './components/explorer/DetailPaneRouter';
import { NAV_ITEMS } from './components/shell/navHierarchy';

interface BeforeInstallPromptEvent extends Event { prompt: () => Promise<void>; }

export const App: React.FC = () => {
  const [state, setRawState] = useState<SupervisorState>(() => (import.meta.env.MODE === 'test' ? createThomasDefaultState() : createBlankSupervisorState()));
  const setState: React.Dispatch<React.SetStateAction<SupervisorState>> = useCallback((u) => setRawState((p) => syncGlobalTimings(p, typeof u === 'function' ? u(p) : u)), []);
  const [target, setTarget] = useState<ExplorerNodeTarget>(() => (import.meta.env.MODE === 'test' ? { kind: 'overview' } : { kind: 'wizard' }));
  const [focusOverride, setFocusMinutes] = useState<number | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [checkInMode, setCheckInMode] = useState<'checkin' | 'review' | null>(null);
  const activeSchedule = state.dailySchedule ?? createDefaultDailySchedule();
  const activeSleep = state.sleepTimer ?? createDefaultSleepTimer();
  const custom = resolveWorkspaceCustomization(state);
  const activeScreen = getSliceKeyForTarget(target);

  const flashStatus = (msg: string) => { setStatusMessage(msg); window.setTimeout(() => setStatusMessage((c) => (c === msg ? null : c)), 4000); };
  const setScreen = useCallback((s: ScreenKey) => setTarget(resolveTargetForScreen(s, state)), [state]);
  const auth = useVaultReload(setState, setScreen, setLastSavedAt, flashStatus);
  const actions = createVaultActionHandlers({ account: auth.account, sessionPassword: auth.sessionPassword, state, setState, setLastSavedAt, flashStatus });
  const ai = useAssistantAndVoice({ state, activeScreen, setState, setTarget, setFocusMinutes, saveSlice: actions.saveSlice, flashStatus });
  const toggleTheme = () => setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.dataset.accent = custom.accentPalette;
    document.documentElement.dataset.density = custom.layoutDensity;
    const iconHref = state.theme === 'light' ? '/icons/icon-light.svg' : '/icons/icon-dark.svg';
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((el) => { el.href = iconHref; });
  }, [state.theme, custom.accentPalette, custom.layoutDensity]);
  useEffect(() => {
    const onInstall = (e: Event) => { e.preventDefault(); setInstallEvent(e as BeforeInstallPromptEvent); };
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ai.setShowPalette((v) => !v); } };
    window.addEventListener('beforeinstallprompt', onInstall); window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('beforeinstallprompt', onInstall); window.removeEventListener('keydown', onKey); };
  }, [ai]);

  const handleTrigger = useCallback((mode: 'checkin' | 'review') => setCheckInMode((cur) => cur ?? mode), []);
  const { showSleepBanner, inSleepWindow } = useRhythmTimers({ active: Boolean(auth.account && !auth.showReloadModal), schedule: activeSchedule, sleepTimer: activeSleep, onTriggerCheckIn: handleTrigger });

  if (!auth.account || !auth.sessionPassword) return <PaywallLogin theme={state.theme} onToggleTheme={toggleTheme} paypalConfig={state.paypalConfig} onAuthenticated={auth.handleAuthenticated} />;

  const activeLabel = getLabelForTarget(target, state);
  const promptInstall = async () => { if (!installEvent) return; await installEvent.prompt(); setInstallEvent(null); };
  const dimClass = activeSleep.dimUiDuringWindow && inSleepWindow ? 'sleep-dim-window' : '';

  return (
    <div className={`app-shell ${dimClass}`}>
      {auth.showReloadModal && <VaultReloadModal ownerEmail={auth.account.email} hasStoreVaultFile={auth.hasStoreVault} hasIndexedDbSnapshot={auth.hasIdbVault} savedAt={auth.storedSavedAt} busy={auth.reloadBusy} error={auth.reloadError} onApproveStoreVault={() => void auth.approveReload('store')} onApproveIndexedDb={() => void auth.approveReload('idb')} onApproveDiskFile={() => void auth.approveReload('disk')} onApproveCreateVault={() => void auth.approveCreateVault()} onDeclineStartFresh={() => auth.setShowReloadModal(false)} />}
      {checkInMode && <DailyCheckInModal scheduledTime={checkInMode === 'review' ? (activeSchedule.reviewTimeOfDay ?? '16:00') : activeSchedule.timeOfDay} snoozeMinutes={activeSchedule.snoozeMinutes} projects={state.projects} quotas={state.weeklyQuotas} habits={state.habits} onComplete={({ projects, quotas, habits, summary, goalsUpdatedCount }) => { setState((s) => ({ ...s, projects, weeklyQuotas: quotas, habits, dailySchedule: checkInMode === 'review' ? recordDailyReviewCompletion(s.dailySchedule ?? createDefaultDailySchedule(), summary, goalsUpdatedCount) : recordCheckInCompletion(s.dailySchedule ?? createDefaultDailySchedule(), summary, goalsUpdatedCount) })); setCheckInMode(null); flashStatus(checkInMode === 'review' ? '4:00 PM Daily Review saved!' : '10:00 AM Daily Check-In saved!'); }} onSnooze={() => { setState((s) => ({ ...s, dailySchedule: snoozeSchedule(s.dailySchedule ?? createDefaultDailySchedule()) })); setCheckInMode(null); }} onDismiss={() => setCheckInMode(null)} />}
      {ai.showPalette && <CommandPaletteModal onClose={() => ai.setShowPalette(false)} onExecute={ai.runCmd} onAskAi={ai.openAiWith} />}
      <ProjectExplorer state={state} selectedTarget={target} canInstallPwa={Boolean(installEvent)} onSelectTarget={setTarget} onInstallPwa={promptInstall} onToggleTheme={toggleTheme} onLockVault={auth.lockVault} />
      <main className="main-stage">
        <header className="topbar no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandCompassIcon theme={state.theme} size={30} />
            <div><div className="eyebrow">Single-Card Detail View · {state.profile.roleTitle}</div><h1 style={{ fontSize: '1.15rem' }}>{activeLabel}</h1></div>
          </div>
          <TopbarActions theme={state.theme} aiProviders={state.aiProviders} pendingVoiceAction={ai.pendingVoice} onOpenPalette={() => ai.setShowPalette(true)} onOpenAssistant={() => ai.setShowAssistant((v) => !v)} onVoiceTranscript={ai.handleVoice} onVoiceError={flashStatus} onConfirmVoice={ai.confirmVoice} onCancelVoice={() => ai.setPendingVoice(null)} onToggleTheme={toggleTheme} />
        </header>
        <div className="stage-body">
          {showSleepBanner && <SleepReminderBanner config={activeSleep} onSnooze={() => setState((s) => ({ ...s, sleepTimer: snoozeSleepReminder(s.sleepTimer ?? createDefaultSleepTimer()) }))} onAcknowledge={() => { setState((s) => ({ ...s, sleepTimer: acknowledgeSleepReminder(s.sleepTimer ?? createDefaultSleepTimer()) })); flashStatus('Good night — sleep wind-down acknowledged.'); }} onOpenSettings={() => setTarget({ kind: 'sleep' })} />}
          <ScreenPersistenceBar screenKey={activeScreen} screenLabel={activeLabel} lastSavedAt={lastSavedAt} statusMessage={statusMessage} onSaveSlice={actions.saveSlice} onLoadSlice={actions.loadSlice} onResetSlice={actions.resetSlice} onExportDiskVault={actions.exportDisk} onImportDiskVault={() => void actions.importDisk(false)} />
          <DetailPaneRouter target={target} state={state} focusMinutes={focusOverride ?? custom.focusSprintMinutes} canInstallPwa={Boolean(installEvent)} onSelectTarget={setTarget} onChangeState={setState} onAskAi={ai.openAiWith} onRunCheckInNow={() => setCheckInMode('checkin')} onInstallPwa={promptInstall} onWizardDone={() => { setTarget({ kind: 'overview' }); flashStatus('6-Phase Setup applied!'); }} onPushGist={actions.pushGist} onPullAndMergeGist={actions.pullAndMergeGist} onMergeLocalDiskFile={() => actions.importDisk(true)} />
        </div>
      </main>
      {ai.showAssistant && <AiAssistantDrawer state={state} activeLabel={activeLabel} initialPrompt={ai.assistantPrompt} onClose={ai.closeAssistant} />}
      <nav className="mobile-nav no-print" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => <button key={item.key} type="button" className={activeScreen === item.key ? 'active' : ''} onClick={() => setScreen(item.key)}>{item.icon}<span>{item.label.split(' ')[0]}</span></button>)}
      </nav>
    </div>
  );
};
