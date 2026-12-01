import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlarmClock,
  AppWindow,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Download,
  Gauge,
  LogOut,
  Mail,
  Moon,
  Plus,
  Settings,
  Sliders,
  SlidersHorizontal,
  Sun,
  Target,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { AuthRecord, FrequencyCadence, ScreenKey, SupervisorState } from './types';
import { createThomasDefaultState } from './data/presets';
import {
  decryptVault,
  encryptVault,
  loadEncryptedVaultFromIndexedDB,
  loadVaultFromDisk,
  saveEncryptedVaultToIndexedDB,
  saveVaultToDisk,
} from './lib/crypto';
import {
  readDefaultStoreVault,
  writeDefaultStoreVault,
} from './lib/vaultStore';
import {
  addGmailDigestItemInState,
  addMilestoneInState,
  addSaturdayReviewInState,
  applySliceFromSnapshot,
  deleteMilestoneInState,
  FREQUENCY_OPTIONS,
  getDefaultAiSummary,
  incrementQuotaInState,
  resetSliceToDefaults,
  toggleGmailHandledInState,
  toggleMilestoneInState,
  toggleTimeBlockInState,
  updateMilestoneInState,
  updateProjectInState,
  updateQuotaInState,
  updateTimeBlockInState,
} from './services/supervisorState';
import { PaywallLogin } from './components/PaywallLogin';
import { VaultReloadModal } from './components/VaultReloadModal';
import { ScreenPersistenceBar } from './components/ScreenPersistenceBar';
import { CommandRail } from './components/CommandRail';
import { SetupWizard } from './components/SetupWizard';
import { McpHub } from './components/McpHub';
import { AiHub } from './components/AiHub';
import { SaturdayReport } from './components/SaturdayReport';
import { HabitsView } from './components/HabitsView';
import { SchedulerView } from './components/SchedulerView';
import { DailyCheckInModal } from './components/DailyCheckInModal';
import { StandaloneBuilderCard } from './components/StandaloneBuilderCard';
import {
  createDefaultDailySchedule,
  fireBrowserNotification,
  recordCheckInCompletion,
  shouldTriggerDailyCheckIn,
  snoozeSchedule,
} from './services/scheduler';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

const NAV_ITEMS: Array<{ key: ScreenKey; label: string; icon: React.ReactNode }> = [
  { key: 'command', label: 'Command Center', icon: <Gauge size={16} /> },
  { key: 'goals', label: 'Goals & Deadlines', icon: <Target size={16} /> },
  { key: 'habits', label: 'Fitness & Violin', icon: <Activity size={16} /> },
  { key: 'inbox', label: 'Gmail Digest', icon: <Mail size={16} /> },
  { key: 'mcp', label: '32 MCP Tools', icon: <Wrench size={16} /> },
  { key: 'ai', label: 'AI Hub (Claude + Gemini)', icon: <Bot size={16} /> },
  { key: 'saturday', label: 'Saturday Review', icon: <CalendarCheck size={16} /> },
  { key: 'scheduler', label: 'Daily Scheduler', icon: <AlarmClock size={16} /> },
  { key: 'wizard', label: '6-Phase Setup', icon: <Sliders size={16} /> },
  { key: 'settings', label: 'Settings & PayPal', icon: <Settings size={16} /> },
];

export const App: React.FC = () => {
  const [state, setState] = useState<SupervisorState>(() => createThomasDefaultState());
  const [account, setAccount] = useState<AuthRecord | null>(null);
  const [sessionPassword, setSessionPassword] = useState<string | null>(null);
  const [screen, setScreen] = useState<ScreenKey>('command');

  // Explicit reload-with-permission modal state
  const [showReloadModal, setShowReloadModal] = useState(false);
  const [hasStoreVaultFile, setHasStoreVaultFile] = useState(false);
  const [hasStoredVault, setHasStoredVault] = useState(false);
  const [storedVaultSavedAt, setStoredVaultSavedAt] = useState<string | null>(null);
  const [reloadBusy, setReloadBusy] = useState(false);
  const [reloadError, setReloadError] = useState<string | null>(null);

  // Per-screen persistence status
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // PWA install prompt & Daily Auto-Run Check-In Modal
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);

  const activeSchedule = state.dailySchedule ?? createDefaultDailySchedule();

  // Quick-add & inline edit states for Goals & Inbox
  const [newMilestoneText, setNewMilestoneText] = useState<Record<string, string>>({});
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);
  const [editingQuotaId, setEditingQuotaId] = useState<string | null>(null);
  const [newEmailSubject, setNewEmailSubject] = useState('');
  const [newEmailFrom, setNewEmailFrom] = useState('');
  const [newEmailAction, setNewEmailAction] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Auto-run daily scheduler ticker (checks every 15 seconds while unlocked)
  useEffect(() => {
    if (!account || showReloadModal || showCheckInModal) return;
    const check = () => {
      if (shouldTriggerDailyCheckIn(activeSchedule)) {
        if (activeSchedule.desktopNotifications) {
          fireBrowserNotification(
            'Digital Supervisor — Daily Goal Check-In',
            `It is ${activeSchedule.timeOfDay}. Time to update progress on all your goals.`
          );
        }
        setShowCheckInModal(true);
      }
    };
    check();
    const id = window.setInterval(check, 15_000);
    return () => window.clearInterval(id);
  }, [account, showReloadModal, showCheckInModal, activeSchedule]);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((cur) => (cur === msg ? null : cur));
    }, 4000);
  };

  const handleAuthenticated = async (
    authAccount: AuthRecord,
    rawPassword: string,
    isNewUser: boolean
  ) => {
    setAccount(authAccount);
    setSessionPassword(rawPassword);

    if (isNewUser) {
      const fresh = createThomasDefaultState();
      fresh.profile.name = authAccount.displayName;
      fresh.profile.email = authAccount.email;
      fresh.profile.setupCompleted = false;
      setState(fresh);
      setScreen('wizard');
      setShowReloadModal(false);
      return;
    }

    // Check default store/vault.dsv AND IndexedDB; ALWAYS ask permission before reloading
    let latestSavedAt: string | null = null;
    try {
      const storeRes = await readDefaultStoreVault();
      const hasFile = Boolean(storeRes && !storeRes.empty && storeRes.envelope);
      setHasStoreVaultFile(hasFile);
      if (hasFile && storeRes?.envelope?.savedAt) {
        latestSavedAt = storeRes.envelope.savedAt;
      }
    } catch {
      setHasStoreVaultFile(false);
    }

    try {
      const env = await loadEncryptedVaultFromIndexedDB(authAccount.email);
      setHasStoredVault(Boolean(env));
      if (env?.savedAt && (!latestSavedAt || env.savedAt > latestSavedAt)) {
        latestSavedAt = env.savedAt;
      }
    } catch {
      setHasStoredVault(false);
    }
    setStoredVaultSavedAt(latestSavedAt);
    setReloadError(null);
    setShowReloadModal(true);
  };

  const handleApproveStoreVault = async () => {
    if (!sessionPassword) return;
    setReloadBusy(true);
    setReloadError(null);
    try {
      const res = await readDefaultStoreVault();
      if (!res || !res.envelope) {
        setReloadError('store/vault.dsv is empty. Start with clean defaults and click Save Screen.');
        return;
      }
      const decrypted = await decryptVault(res.envelope, sessionPassword);
      setState(decrypted);
      setLastSavedAt(res.envelope.savedAt);
      setShowReloadModal(false);
      flashStatus('Encrypted store/vault.dsv decrypted & restored');
    } catch (err) {
      setReloadError(
        err instanceof Error
          ? err.message
          : 'Decryption failed for store/vault.dsv. Verify password.'
      );
    } finally {
      setReloadBusy(false);
    }
  };

  const handleApproveIndexedDb = async () => {
    if (!account || !sessionPassword) return;
    setReloadBusy(true);
    setReloadError(null);
    try {
      const env = await loadEncryptedVaultFromIndexedDB(account.email);
      if (!env) {
        setShowReloadModal(false);
        return;
      }
      const decrypted = await decryptVault(env, sessionPassword);
      setState(decrypted);
      setLastSavedAt(env.savedAt);
      setShowReloadModal(false);
      flashStatus('Encrypted vault decrypted & restored');
    } catch {
      setReloadError('Decryption failed. Password mismatch or corrupted vault.');
    } finally {
      setReloadBusy(false);
    }
  };

  const handleApproveDiskFile = async () => {
    if (!sessionPassword) return;
    setReloadBusy(true);
    setReloadError(null);
    try {
      const env = await loadVaultFromDisk();
      const decrypted = await decryptVault(env, sessionPassword);
      setState(decrypted);
      setLastSavedAt(env.savedAt);
      setShowReloadModal(false);
      flashStatus('Decrypted .dsv disk vault loaded');
    } catch (err) {
      setReloadError(err instanceof Error ? err.message : 'Failed to decrypt .dsv file.');
    } finally {
      setReloadBusy(false);
    }
  };

  const handleSaveSlice = async (screenKey: ScreenKey) => {
    if (!account || !sessionPassword) return;
    try {
      const now = new Date().toISOString();
      const nextState: SupervisorState = { ...state, updatedAt: now };
      const envelope = await encryptVault(nextState, sessionPassword, account.email);
      await saveEncryptedVaultToIndexedDB(account.email, envelope);
      const savedToStore = await writeDefaultStoreVault(envelope);
      setState(nextState);
      setLastSavedAt(now);
      flashStatus(
        savedToStore
          ? `Encrypted & saved to store/vault.dsv (${screenKey})`
          : `Encrypted & saved to browser vault (${screenKey})`
      );
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleLoadSlice = async (screenKey: ScreenKey) => {
    if (!account || !sessionPassword) return;
    try {
      const storeRes = await readDefaultStoreVault();
      const env =
        (storeRes && !storeRes.empty ? storeRes.envelope : null) ??
        (await loadEncryptedVaultFromIndexedDB(account.email));
      if (!env) {
        flashStatus('No saved encrypted snapshot yet — click Save Screen first');
        return;
      }
      const saved = await decryptVault(env, sessionPassword);
      setState((cur) => applySliceFromSnapshot(cur, saved, screenKey));
      flashStatus(`Reloaded encrypted slice (${screenKey})`);
    } catch {
      flashStatus('Could not decrypt saved slice');
    }
  };

  const handleResetSlice = (screenKey: ScreenKey) => {
    const defaults = createThomasDefaultState();
    setState((cur) => resetSliceToDefaults(cur, defaults, screenKey));
    flashStatus(`Reset ${screenKey} to defaults`);
  };

  const handleExportDiskVault = async () => {
    if (!account || !sessionPassword) return;
    try {
      const envelope = await encryptVault(state, sessionPassword, account.email);
      await saveEncryptedVaultToIndexedDB(account.email, envelope);
      await writeDefaultStoreVault(envelope);
      const res = await saveVaultToDisk(envelope, 'vault.dsv');
      setLastSavedAt(envelope.savedAt);
      flashStatus(`Encrypted vault written to disk (${res.fileName})`);
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Disk export cancelled');
    }
  };

  const handleImportDiskVault = async () => {
    if (!sessionPassword) return;
    try {
      const envelope = await loadVaultFromDisk();
      const decrypted = await decryptVault(envelope, sessionPassword);
      setState(decrypted);
      setLastSavedAt(envelope.savedAt);
      flashStatus('Decrypted .dsv disk vault loaded');
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Disk import failed');
    }
  };

  const toggleTheme = () => {
    setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
  };

  const toggleMilestone = (projectId: string, milestoneId: string) => {
    setState((s) => toggleMilestoneInState(s, projectId, milestoneId));
  };

  const toggleTimeBlock = (id: string) => {
    setState((s) => toggleTimeBlockInState(s, id));
  };

  if (!account || !sessionPassword) {
    return (
      <PaywallLogin
        theme={state.theme}
        onToggleTheme={toggleTheme}
        paypalConfig={state.paypalConfig}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const activeNav = NAV_ITEMS.find((n) => n.key === screen) ?? NAV_ITEMS[0];
  const unhandledMailCount = state.gmailDigest.filter((m) => !m.handled).length;

  return (
    <div className="app-shell">
      {showReloadModal && (
        <VaultReloadModal
          ownerEmail={account.email}
          hasStoreVaultFile={hasStoreVaultFile}
          hasIndexedDbSnapshot={hasStoredVault}
          savedAt={storedVaultSavedAt}
          busy={reloadBusy}
          error={reloadError}
          onApproveStoreVault={handleApproveStoreVault}
          onApproveIndexedDb={handleApproveIndexedDb}
          onApproveDiskFile={handleApproveDiskFile}
          onDeclineStartFresh={() => setShowReloadModal(false)}
        />
      )}

      {showCheckInModal && (
        <DailyCheckInModal
          scheduledTime={activeSchedule.timeOfDay}
          snoozeMinutes={activeSchedule.snoozeMinutes}
          projects={state.projects}
          quotas={state.weeklyQuotas}
          habits={state.habits}
          onComplete={({ projects, quotas, habits, summary, goalsUpdatedCount }) => {
            setState((s) => ({
              ...s,
              projects,
              weeklyQuotas: quotas,
              habits,
              dailySchedule: recordCheckInCompletion(
                s.dailySchedule ?? createDefaultDailySchedule(),
                summary,
                goalsUpdatedCount
              ),
            }));
            setShowCheckInModal(false);
            flashStatus('Daily goal check-in saved! Click Save Screen to persist to store/vault.dsv.');
          }}
          onSnooze={() => {
            setState((s) => ({
              ...s,
              dailySchedule: snoozeSchedule(s.dailySchedule ?? createDefaultDailySchedule()),
            }));
            setShowCheckInModal(false);
            flashStatus(`Snoozed daily check-in for ${activeSchedule.snoozeMinutes} minutes`);
          }}
          onDismiss={() => setShowCheckInModal(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="sidebar no-print" aria-label="Primary navigation">
        <div className="brand-plate">
          <div className="brand-dial">
            <Compass size={18} />
          </div>
          <div>
            <div className="brand-title">Digital Supervisor</div>
            <div className="brand-sub">{state.profile.name}</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-item ${screen === item.key ? 'active' : ''}`}
              onClick={() => setScreen(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.key === 'inbox' && unhandledMailCount > 0 && (
                <span className="nav-badge font-mono">{unhandledMailCount}</span>
              )}
              {item.key === 'mcp' && (
                <span className="nav-badge font-mono">{state.mcpConnectors.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-sm btn-cobalt"
            onClick={() => setScreen('settings')}
          >
            <AppWindow size={14} /> Create Standalone App
          </button>
          {installEvent && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={async () => {
                await installEvent.prompt();
                setInstallEvent(null);
              }}
            >
              <Download size={14} /> Install PWA App
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={toggleTheme}>
            {state.theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            Switch to {state.theme === 'dark' ? 'Light' : 'Dark'} Mode
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => {
              setAccount(null);
              setSessionPassword(null);
            }}
          >
            <LogOut size={14} /> Lock Vault
          </button>
        </div>
      </aside>

      {/* Main Stage */}
      <main className="main-stage">
        <header className="topbar no-print">
          <div>
            <div className="eyebrow">{state.profile.roleTitle}</div>
            <h1 style={{ fontSize: '1.15rem' }}>{activeNav.label}</h1>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="pill pill-brass font-mono">
              AI: {getDefaultAiSummary(state.aiProviders)}
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {state.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        <div className="stage-body">
          {/* Persistent Save / Load / Reset bar on EVERY screen */}
          <ScreenPersistenceBar
            screenKey={screen}
            screenLabel={activeNav.label}
            lastSavedAt={lastSavedAt}
            statusMessage={statusMessage}
            onSaveSlice={handleSaveSlice}
            onLoadSlice={handleLoadSlice}
            onResetSlice={handleResetSlice}
            onExportDiskVault={handleExportDiskVault}
            onImportDiskVault={handleImportDiskVault}
          />

          {/* Signature Command Rail pinned on Command Center */}
          {screen === 'command' && state.profile.customWidgets.showCommandRail && (
            <CommandRail
              state={state}
              onToggleTimeBlock={toggleTimeBlock}
              onToggleMilestone={toggleMilestone}
              onUpdateTimeBlock={(blockId, patch) =>
                setState((s) => updateTimeBlockInState(s, blockId, patch))
              }
              onUpdateMilestone={(projectId, milestoneId, patch) =>
                setState((s) => updateMilestoneInState(s, projectId, milestoneId, patch))
              }
            />
          )}

          {/* SCREEN 1: COMMAND CENTER */}
          {screen === 'command' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-3">
                {state.projects.map((proj) => (
                  <div key={proj.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="card-header" style={{ marginBottom: 0 }}>
                      <div>
                        <div className="eyebrow">Due {proj.deadline}</div>
                        <h3 style={{ fontSize: '1rem', marginTop: 2 }}>{proj.name}</h3>
                      </div>
                      <span className="pill pill-brass font-mono">{proj.progressPct}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${proj.progressPct}%` }} />
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                      {proj.currentMetricLabel}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {proj.milestones.slice(0, 3).map((m) => (
                        <label
                          key={m.id}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 8,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            textDecoration: m.done ? 'line-through' : 'none',
                            opacity: m.done ? 0.6 : 1,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={m.done}
                            onChange={() => toggleMilestone(proj.id, m.id)}
                          />
                          <span>{m.title}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid-2">
                {/* Weekly Quotas */}
                {state.profile.customWidgets.showWeeklyQuotas && (
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="card-header" style={{ marginBottom: 0 }}>
                      <h3 className="card-title">Weekly Publishing Quotas</h3>
                      <button type="button" className="btn btn-sm" onClick={() => setScreen('goals')}>
                        Manage
                      </button>
                    </div>
                    {state.weeklyQuotas.map((q) => (
                      <div
                        key={q.id}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-hairline)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div>
                          <strong>{q.label}</strong>
                          <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                            {q.completedThisWeek} / {q.targetPerWeek} {q.unit} this week
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => setState((s) => incrementQuotaInState(s, q.id))}
                        >
                          +1 Shipped
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Priority Gmail Snapshot */}
                {state.profile.customWidgets.showGmailDigest && (
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="card-header" style={{ marginBottom: 0 }}>
                      <h3 className="card-title">
                        <Mail size={16} style={{ color: 'var(--accent-cobalt)' }} /> Important Gmail Digest
                      </h3>
                      <button type="button" className="btn btn-sm" onClick={() => setScreen('inbox')}>
                        Open All ({state.gmailDigest.length})
                      </button>
                    </div>
                    {state.gmailDigest.slice(0, 3).map((mail) => (
                      <div
                        key={mail.id}
                        style={{
                          padding: 10,
                          borderRadius: 10,
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-hairline)',
                          opacity: mail.handled ? 0.55 : 1,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <strong style={{ fontSize: '0.84rem' }}>{mail.subject}</strong>
                          <span className={`pill ${mail.priority === 'urgent' ? 'pill-crimson' : 'pill-cobalt'}`}>
                            {mail.pillarTag}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                          {mail.actionRequired}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCREEN 2: GOALS & DEADLINES */}
          {screen === 'goals' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {state.projects.map((proj) => (
                <div key={proj.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="card-header" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
                    <div>
                      <div className="eyebrow">
                        Deadline: {proj.deadline} · {proj.category.toUpperCase()}
                        {proj.frequency ? ` · ${proj.frequency}` : ''}
                        {proj.dailyTimeLimitMinutes ? ` · max ${proj.dailyTimeLimitMinutes}m/day` : ''}
                      </div>
                      <h2 style={{ fontSize: '1.2rem', marginTop: 2 }}>{proj.name}</h2>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className="pill pill-brass font-mono">{proj.progressPct}% Complete</span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          setEditingProjectId(editingProjectId === proj.id ? null : proj.id)
                        }
                      >
                        <SlidersHorizontal size={13} /> Timing &amp; Limits
                      </button>
                    </div>
                  </div>

                  {editingProjectId === proj.id && (
                    <div
                      className="grid-4"
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border-strong)',
                      }}
                    >
                      <div className="field">
                        <label>Hard Deadline</label>
                        <input
                          type="date"
                          className="input font-mono"
                          value={proj.deadline}
                          onChange={(e) =>
                            setState((s) =>
                              updateProjectInState(s, proj.id, { deadline: e.target.value })
                            )
                          }
                        />
                      </div>
                      <div className="field">
                        <label>Sprint Frequency</label>
                        <select
                          className="select"
                          value={proj.frequency ?? 'daily'}
                          onChange={(e) =>
                            setState((s) =>
                              updateProjectInState(s, proj.id, {
                                frequency: e.target.value as FrequencyCadence,
                              })
                            )
                          }
                        >
                          {FREQUENCY_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Daily Time Limit (mins)</label>
                        <input
                          type="number"
                          min={10}
                          className="input font-mono"
                          value={proj.dailyTimeLimitMinutes ?? ''}
                          placeholder="e.g. 120"
                          onChange={(e) =>
                            setState((s) =>
                              updateProjectInState(s, proj.id, {
                                dailyTimeLimitMinutes: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              })
                            )
                          }
                        />
                      </div>
                      <div className="field">
                        <label>Target Limit (Optional)</label>
                        <input
                          type="number"
                          min={1}
                          className="input font-mono"
                          value={proj.targetLimit ?? ''}
                          placeholder="e.g. 200 pages"
                          onChange={(e) =>
                            setState((s) =>
                              updateProjectInState(s, proj.id, {
                                targetLimit: e.target.value ? Number(e.target.value) : undefined,
                              })
                            )
                          }
                        />
                      </div>
                    </div>
                  )}

                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    {proj.statusNote}
                  </p>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${proj.progressPct}%` }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {proj.milestones.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          padding: 10,
                          borderRadius: 9,
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-hairline)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9, cursor: 'pointer', flex: 1 }}>
                            <input
                              type="checkbox"
                              checked={m.done}
                              onChange={() => toggleMilestone(proj.id, m.id)}
                            />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.86rem', textDecoration: m.done ? 'line-through' : 'none' }}>
                                {m.title}
                              </div>
                              {m.sourceNote && (
                                <div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                                  Benchmark: {m.sourceNote}
                                </div>
                              )}
                            </div>
                          </label>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                            <span className="pill font-mono">
                              {m.dueDate}
                              {m.scheduledTime ? ` @ ${m.scheduledTime}` : ''}
                            </span>
                            {m.frequency && <span className="pill pill-cobalt">{m.frequency}</span>}
                            {m.timeLimitMinutes && (
                              <span className="pill pill-brass font-mono">max {m.timeLimitMinutes}m</span>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm"
                              aria-label={`Edit milestone ${m.title}`}
                              onClick={() =>
                                setEditingMilestoneId(editingMilestoneId === m.id ? null : m.id)
                              }
                            >
                              <SlidersHorizontal size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              aria-label={`Delete milestone ${m.title}`}
                              onClick={() =>
                                setState((s) => deleteMilestoneInState(s, proj.id, m.id))
                              }
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>

                        {editingMilestoneId === m.id && (
                          <div
                            className="grid-4"
                            style={{
                              paddingTop: 8,
                              borderTop: '1px solid var(--border-hairline)',
                            }}
                          >
                            <div className="field">
                              <label>Due Date</label>
                              <input
                                type="date"
                                className="input font-mono"
                                value={m.dueDate}
                                onChange={(e) =>
                                  setState((s) =>
                                    updateMilestoneInState(s, proj.id, m.id, {
                                      dueDate: e.target.value,
                                    })
                                  )
                                }
                              />
                            </div>
                            <div className="field">
                              <label>Scheduled Time</label>
                              <input
                                type="time"
                                className="input font-mono"
                                value={m.scheduledTime ?? ''}
                                onChange={(e) =>
                                  setState((s) =>
                                    updateMilestoneInState(s, proj.id, m.id, {
                                      scheduledTime: e.target.value || undefined,
                                    })
                                  )
                                }
                              />
                            </div>
                            <div className="field">
                              <label>Frequency</label>
                              <select
                                className="select"
                                value={m.frequency ?? 'once'}
                                onChange={(e) =>
                                  setState((s) =>
                                    updateMilestoneInState(s, proj.id, m.id, {
                                      frequency: e.target.value as FrequencyCadence,
                                    })
                                  )
                                }
                              >
                                {FREQUENCY_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="field">
                              <label>Time Limit (mins)</label>
                              <input
                                type="number"
                                min={5}
                                className="input font-mono"
                                value={m.timeLimitMinutes ?? ''}
                                placeholder="e.g. 60"
                                onChange={(e) =>
                                  setState((s) =>
                                    updateMilestoneInState(s, proj.id, m.id, {
                                      timeLimitMinutes: e.target.value
                                        ? Number(e.target.value)
                                        : undefined,
                                    })
                                  )
                                }
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      value={newMilestoneText[proj.id] ?? ''}
                      onChange={(e) =>
                        setNewMilestoneText((prev) => ({ ...prev, [proj.id]: e.target.value }))
                      }
                      placeholder="Add new milestone..."
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        const text = (newMilestoneText[proj.id] ?? '').trim();
                        if (!text) return;
                        setState((s) => addMilestoneInState(s, proj.id, text));
                        setNewMilestoneText((prev) => ({ ...prev, [proj.id]: '' }));
                      }}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              ))}

              {/* Editable Weekly Quotas Card */}
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="card-header" style={{ marginBottom: 0 }}>
                  <h2 style={{ fontSize: '1.15rem' }}>Recurring Quotas — Timing, Frequency &amp; Limits</h2>
                </div>
                {state.weeklyQuotas.map((q) => (
                  <div
                    key={q.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <div>
                        <strong>{q.label}</strong>
                        <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                          {q.completedThisWeek} / {q.targetPerWeek} {q.unit} · {q.frequency ?? 'weekly'}
                          {q.scheduledTime ? ` @ ${q.scheduledTime}` : ''}
                          {q.maxCap ? ` · cap ${q.maxCap}` : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => setState((s) => incrementQuotaInState(s, q.id))}
                        >
                          +1 Shipped
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          aria-label={`Edit quota ${q.label}`}
                          onClick={() => setEditingQuotaId(editingQuotaId === q.id ? null : q.id)}
                        >
                          <SlidersHorizontal size={13} />
                        </button>
                      </div>
                    </div>

                    {editingQuotaId === q.id && (
                      <div
                        className="grid-4"
                        style={{ paddingTop: 8, borderTop: '1px solid var(--border-hairline)' }}
                      >
                        <div className="field">
                          <label>Target Limit ({q.unit})</label>
                          <input
                            type="number"
                            min={1}
                            className="input font-mono"
                            value={q.targetPerWeek}
                            onChange={(e) =>
                              setState((s) =>
                                updateQuotaInState(s, q.id, {
                                  targetPerWeek: Math.max(1, Number(e.target.value)),
                                })
                              )
                            }
                          />
                        </div>
                        <div className="field">
                          <label>Max Cap</label>
                          <input
                            type="number"
                            min={1}
                            className="input font-mono"
                            value={q.maxCap ?? ''}
                            placeholder="Optional"
                            onChange={(e) =>
                              setState((s) =>
                                updateQuotaInState(s, q.id, {
                                  maxCap: e.target.value ? Number(e.target.value) : undefined,
                                })
                              )
                            }
                          />
                        </div>
                        <div className="field">
                          <label>Frequency</label>
                          <select
                            className="select"
                            value={q.frequency ?? 'weekly'}
                            onChange={(e) =>
                              setState((s) =>
                                updateQuotaInState(s, q.id, {
                                  frequency: e.target.value as FrequencyCadence,
                                })
                              )
                            }
                          >
                            {FREQUENCY_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="field">
                          <label>Scheduled Time</label>
                          <input
                            type="time"
                            className="input font-mono"
                            value={q.scheduledTime ?? ''}
                            onChange={(e) =>
                              setState((s) =>
                                updateQuotaInState(s, q.id, {
                                  scheduledTime: e.target.value || undefined,
                                })
                              )
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCREEN 3: HABITS & VIOLIN */}
          {screen === 'habits' && (
            <HabitsView
              habits={state.habits}
              onChange={(habits) => setState((s) => ({ ...s, habits }))}
            />
          )}

          {/* SCREEN 4: GMAIL DIGEST */}
          {screen === 'inbox' && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="card-header" style={{ marginBottom: 0 }}>
                <div>
                  <div className="eyebrow">Connected Account: {state.profile.email}</div>
                  <h2 style={{ fontSize: '1.25rem', marginTop: 2 }}>Daily Important Gmail Digest</h2>
                </div>
                <span className="pill pill-cobalt font-mono">{unhandledMailCount} Actionable</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {state.gmailDigest.map((mail) => (
                  <div
                    key={mail.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      opacity: mail.handled ? 0.55 : 1,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <strong>{mail.subject}</strong>
                        <span className={`pill ${mail.priority === 'urgent' ? 'pill-crimson' : 'pill-cobalt'}`}>
                          {mail.pillarTag}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                        {mail.from} · <span className="font-mono">{mail.date}</span>
                      </div>
                      <div style={{ fontSize: '0.82rem', marginTop: 4 }}>{mail.actionRequired}</div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${mail.handled ? '' : 'btn-primary'}`}
                      onClick={() => setState((s) => toggleGmailHandledInState(s, mail.id))}
                    >
                      <CheckCircle2 size={14} /> {mail.handled ? 'Reopen' : 'Mark Handled'}
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newEmailSubject.trim()) return;
                  setState((s) =>
                    addGmailDigestItemInState(s, {
                      subject: newEmailSubject,
                      from: newEmailFrom,
                      actionRequired: newEmailAction,
                    })
                  );
                  setNewEmailSubject('');
                  setNewEmailFrom('');
                  setNewEmailAction('');
                }}
                className="grid-4"
                style={{ alignItems: 'end' }}
              >
                <div className="field">
                  <label>Add Important Email</label>
                  <input
                    className="input"
                    value={newEmailSubject}
                    onChange={(e) => setNewEmailSubject(e.target.value)}
                    placeholder="Subject..."
                  />
                </div>
                <div className="field">
                  <label>Sender</label>
                  <input
                    className="input"
                    value={newEmailFrom}
                    onChange={(e) => setNewEmailFrom(e.target.value)}
                    placeholder="sender@domain.com"
                  />
                </div>
                <div className="field">
                  <label>Action Needed</label>
                  <input
                    className="input"
                    value={newEmailAction}
                    onChange={(e) => setNewEmailAction(e.target.value)}
                    placeholder="Next step..."
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <Plus size={14} /> Add to Digest
                </button>
              </form>
            </div>
          )}

          {/* SCREEN 5: 32 MCP TOOLS */}
          {screen === 'mcp' && (
            <McpHub
              connectors={state.mcpConnectors}
              onChange={(mcpConnectors) => setState((s) => ({ ...s, mcpConnectors }))}
            />
          )}

          {/* SCREEN 6: AI HUB */}
          {screen === 'ai' && (
            <AiHub
              state={state}
              onChangeProviders={(aiProviders) => setState((s) => ({ ...s, aiProviders }))}
            />
          )}

          {/* SCREEN 7: SATURDAY REVIEW */}
          {screen === 'saturday' && (
            <SaturdayReport
              state={state}
              onAddReview={(rev) => setState((s) => addSaturdayReviewInState(s, rev))}
            />
          )}

          {/* SCREEN 7B: DAILY AUTO-RUN SCHEDULER */}
          {screen === 'scheduler' && (
            <SchedulerView
              schedule={activeSchedule}
              onChange={(dailySchedule) => setState((s) => ({ ...s, dailySchedule }))}
              onRunNow={() => setShowCheckInModal(true)}
            />
          )}

          {/* SCREEN 8: 6-PHASE SETUP WIZARD */}
          {screen === 'wizard' && (
            <SetupWizard
              state={state}
              onApplyWizard={(patch) => setState((s) => ({ ...s, ...patch }))}
              onFinish={() => {
                setScreen('command');
                flashStatus('6-Phase Setup applied! Click Save Screen to encrypt to vault.');
              }}
            />
          )}

          {/* SCREEN 9: SETTINGS, PAYPAL & STANDALONE APP BUILDER */}
          {screen === 'settings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <StandaloneBuilderCard
                state={state}
                canInstallPwa={Boolean(installEvent)}
                onTriggerPwaInstall={async () => {
                  if (!installEvent) return;
                  await installEvent.prompt();
                  setInstallEvent(null);
                }}
              />
              <div className="grid-2">
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 style={{ fontSize: '1.15rem' }}>PayPal Paywall Configuration</h2>
                <div className="field">
                  <label>PayPal Checkout / PayPal.me Link</label>
                  <input
                    className="input font-mono"
                    value={state.paypalConfig.paymentLink}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        paypalConfig: { ...s.paypalConfig, paymentLink: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label>Monthly Price (USD)</label>
                    <input
                      type="number"
                      className="input font-mono"
                      value={state.paypalConfig.monthlyPriceUsd}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          paypalConfig: { ...s.paypalConfig, monthlyPriceUsd: Number(e.target.value) },
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Annual Price (USD)</label>
                    <input
                      type="number"
                      className="input font-mono"
                      value={state.paypalConfig.annualPriceUsd}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          paypalConfig: { ...s.paypalConfig, annualPriceUsd: Number(e.target.value) },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 style={{ fontSize: '1.15rem' }}>Dashboard Widget Customization</h2>
                {(
                  [
                    ['showCommandRail', 'Pin Live Daily Command Rail'],
                    ['showGmailDigest', 'Show Important Gmail Digest Card'],
                    ['showWeeklyQuotas', 'Show Weekly Publishing Quotas'],
                    ['showViolinTimer', 'Enable Violin Practice Stopwatch'],
                    ['showSkipCounter', 'Enable 600-Skip Counter'],
                    ['showRustTrack', 'Show Rust Systems Dev US Track'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: '0.88rem' }}>
                    <input
                      type="checkbox"
                      checked={state.profile.customWidgets[key]}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          profile: {
                            ...s.profile,
                            customWidgets: {
                              ...s.profile.customWidgets,
                              [key]: e.target.checked,
                            },
                          },
                        }))
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile / Tablet Bottom Nav */}
      <nav className="mobile-nav no-print" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={screen === item.key ? 'active' : ''}
            onClick={() => setScreen(item.key)}
          >
            {item.icon}
            <span>{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
