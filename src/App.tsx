import React, { useEffect, useState } from 'react';
import { Command, Moon, Sun } from 'lucide-react';
import type { ScreenKey, SupervisorState } from './types';
import { createThomasDefaultState } from './data/presets';
import { getDefaultAiSummary } from './services/supervisorState';
import { createDefaultDailySchedule, fireBrowserNotification, recordCheckInCompletion, shouldTriggerDailyCheckIn, snoozeSchedule } from './services/scheduler';
import { executeCommandAction } from './services/commandExecutor';
import { createVaultActionHandlers } from './hooks/useVaultActions';
import { useVaultReload } from './hooks/useVaultReload';
import { PaywallLogin } from './components/PaywallLogin';
import { VaultReloadModal } from './components/VaultReloadModal';
import { ScreenPersistenceBar } from './components/ScreenPersistenceBar';
import { DailyCheckInModal } from './components/DailyCheckInModal';
import { CommandPaletteModal } from './components/command/CommandPaletteModal';
import { AppSidebar, NAV_ITEMS } from './components/shell/AppSidebar';
import { AppScreenRouter } from './components/shell/AppScreenRouter';

interface BeforeInstallPromptEvent extends Event { prompt: () => Promise<void>; }

export const App: React.FC = () => {
  const [state, setState] = useState<SupervisorState>(() => createThomasDefaultState());
  const [screen, setScreen] = useState<ScreenKey>('command');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const activeSchedule = state.dailySchedule ?? createDefaultDailySchedule();

  const flashStatus = (msg: string) => { setStatusMessage(msg); window.setTimeout(() => setStatusMessage((c) => (c === msg ? null : c)), 4000); };
  const auth = useVaultReload(setState, setScreen, setLastSavedAt, flashStatus);
  const actions = createVaultActionHandlers({ account: auth.account, sessionPassword: auth.sessionPassword, state, setState, setLastSavedAt, flashStatus });
  const toggleTheme = () => setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));

  useEffect(() => { document.documentElement.dataset.theme = state.theme; }, [state.theme]);
  useEffect(() => {
    const onInstall = (e: Event) => { e.preventDefault(); setInstallEvent(e as BeforeInstallPromptEvent); };
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setShowPalette((v) => !v); } };
    window.addEventListener('beforeinstallprompt', onInstall);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('beforeinstallprompt', onInstall); window.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => {
    if (!auth.account || auth.showReloadModal || showCheckIn) return;
    const check = () => {
      if (shouldTriggerDailyCheckIn(activeSchedule)) {
        if (activeSchedule.desktopNotifications) fireBrowserNotification('Digital Supervisor', `Daily check-in at ${activeSchedule.timeOfDay}`);
        setShowCheckIn(true);
      }
    };
    check();
    const id = window.setInterval(check, 15_000);
    return () => window.clearInterval(id);
  }, [auth.account, auth.showReloadModal, showCheckIn, activeSchedule]);

  if (!auth.account || !auth.sessionPassword) return <PaywallLogin theme={state.theme} onToggleTheme={toggleTheme} paypalConfig={state.paypalConfig} onAuthenticated={auth.handleAuthenticated} />;

  const activeNav = NAV_ITEMS.find((n) => n.key === screen) ?? NAV_ITEMS[0];
  const promptInstall = async () => { if (!installEvent) return; await installEvent.prompt(); setInstallEvent(null); };

  return (
    <div className="app-shell">
      {auth.showReloadModal && <VaultReloadModal ownerEmail={auth.account.email} hasStoreVaultFile={auth.hasStoreVault} hasIndexedDbSnapshot={auth.hasIdbVault} savedAt={auth.storedSavedAt} busy={auth.reloadBusy} error={auth.reloadError} onApproveStoreVault={() => void auth.approveReload('store')} onApproveIndexedDb={() => void auth.approveReload('idb')} onApproveDiskFile={() => void auth.approveReload('disk')} onDeclineStartFresh={() => auth.setShowReloadModal(false)} />}
      {showCheckIn && <DailyCheckInModal scheduledTime={activeSchedule.timeOfDay} snoozeMinutes={activeSchedule.snoozeMinutes} projects={state.projects} quotas={state.weeklyQuotas} habits={state.habits} onComplete={({ projects, quotas, habits, summary, goalsUpdatedCount }) => { setState((s) => ({ ...s, projects, weeklyQuotas: quotas, habits, dailySchedule: recordCheckInCompletion(s.dailySchedule ?? createDefaultDailySchedule(), summary, goalsUpdatedCount) })); setShowCheckIn(false); flashStatus('Daily goal check-in saved!'); }} onSnooze={() => { setState((s) => ({ ...s, dailySchedule: snoozeSchedule(s.dailySchedule ?? createDefaultDailySchedule()) })); setShowCheckIn(false); }} onDismiss={() => setShowCheckIn(false)} />}
      {showPalette && <CommandPaletteModal onClose={() => setShowPalette(false)} onExecute={(act) => { const res = executeCommandAction(state, act); setState(res.nextState); if (res.navigateTo) setScreen(res.navigateTo); if (res.focusMinutes) setFocusMinutes(res.focusMinutes); if (res.triggerSave) void actions.saveSlice(screen); flashStatus(res.message); }} />}
      <AppSidebar profileName={state.profile.name} screen={screen} theme={state.theme} unhandledMailCount={state.gmailDigest.filter((m) => !m.handled).length} mcpCount={state.mcpConnectors.length} canInstallPwa={Boolean(installEvent)} onSelectScreen={setScreen} onInstallPwa={promptInstall} onToggleTheme={toggleTheme} onLockVault={auth.lockVault} />
      <main className="main-stage">
        <header className="topbar no-print">
          <div><div className="eyebrow">{state.profile.roleTitle}</div><h1 style={{ fontSize: '1.15rem' }}>{activeNav.label}</h1></div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="btn btn-sm" onClick={() => setShowPalette(true)} aria-label="Open Command Palette"><Command size={14} /> Cmd+K</button>
            <span className="pill pill-brass font-mono">AI: {getDefaultAiSummary(state.aiProviders)}</span>
            <button type="button" className="btn btn-sm" onClick={toggleTheme} aria-label="Toggle theme">{state.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
        </header>
        <div className="stage-body">
          <ScreenPersistenceBar screenKey={screen} screenLabel={activeNav.label} lastSavedAt={lastSavedAt} statusMessage={statusMessage} onSaveSlice={actions.saveSlice} onLoadSlice={actions.loadSlice} onResetSlice={actions.resetSlice} onExportDiskVault={actions.exportDisk} onImportDiskVault={() => void actions.importDisk(false)} />
          <AppScreenRouter screen={screen} state={state} focusMinutes={focusMinutes} canInstallPwa={Boolean(installEvent)} onNavigate={setScreen} onChangeState={setState} onRunCheckInNow={() => setShowCheckIn(true)} onInstallPwa={promptInstall} onWizardDone={() => { setScreen('command'); flashStatus('6-Phase Setup applied!'); }} onPushGist={actions.pushGist} onPullAndMergeGist={actions.pullAndMergeGist} onMergeLocalDiskFile={() => actions.importDisk(true)} />
        </div>
      </main>
      <nav className="mobile-nav no-print" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => <button key={item.key} type="button" className={screen === item.key ? 'active' : ''} onClick={() => setScreen(item.key)}>{item.icon}<span>{item.label.split(' ')[0]}</span></button>)}
      </nav>
    </div>
  );
};
