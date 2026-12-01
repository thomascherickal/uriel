import React, { useEffect, useState } from 'react';
import {
  Activity,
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
  Sun,
  Target,
  Wrench,
} from 'lucide-react';
import type { AuthRecord, ScreenKey, SupervisorState } from './types';
import { createThomasDefaultState } from './data/presets';
import {
  decryptVault,
  encryptVault,
  loadEncryptedVaultFromIndexedDB,
  loadVaultFromDisk,
  saveEncryptedVaultToIndexedDB,
  saveVaultToDisk,
} from './lib/crypto';
import { PaywallLogin } from './components/PaywallLogin';
import { VaultReloadModal } from './components/VaultReloadModal';
import { ScreenPersistenceBar } from './components/ScreenPersistenceBar';
import { CommandRail } from './components/CommandRail';
import { SetupWizard } from './components/SetupWizard';
import { McpHub } from './components/McpHub';
import { AiHub } from './components/AiHub';
import { SaturdayReport } from './components/SaturdayReport';
import { HabitsView } from './components/HabitsView';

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
  const [hasStoredVault, setHasStoredVault] = useState(false);
  const [storedVaultSavedAt, setStoredVaultSavedAt] = useState<string | null>(null);
  const [reloadBusy, setReloadBusy] = useState(false);
  const [reloadError, setReloadError] = useState<string | null>(null);

  // Per-screen persistence status
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // PWA install prompt
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  // Quick-add states for Goals & Inbox
  const [newMilestoneText, setNewMilestoneText] = useState<Record<string, string>>({});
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

    // Check IndexedDB for encrypted vault and ALWAYS ask permission before reloading
    try {
      const env = await loadEncryptedVaultFromIndexedDB(authAccount.email);
      setHasStoredVault(Boolean(env));
      setStoredVaultSavedAt(env?.savedAt ?? null);
    } catch {
      setHasStoredVault(false);
    }
    setReloadError(null);
    setShowReloadModal(true);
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
      setState(nextState);
      setLastSavedAt(now);
      flashStatus(`Encrypted & saved (${screenKey})`);
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleLoadSlice = async (screenKey: ScreenKey) => {
    if (!account || !sessionPassword) return;
    try {
      const env = await loadEncryptedVaultFromIndexedDB(account.email);
      if (!env) {
        flashStatus('No saved encrypted snapshot yet — click Save Screen first');
        return;
      }
      const saved = await decryptVault(env, sessionPassword);
      setState((cur) => {
        switch (screenKey) {
          case 'goals':
            return { ...cur, projects: saved.projects, weeklyQuotas: saved.weeklyQuotas };
          case 'habits':
            return { ...cur, habits: saved.habits, timeBlocks: saved.timeBlocks };
          case 'inbox':
            return { ...cur, gmailDigest: saved.gmailDigest };
          case 'mcp':
            return { ...cur, mcpConnectors: saved.mcpConnectors };
          case 'ai':
            return { ...cur, aiProviders: saved.aiProviders };
          case 'saturday':
            return { ...cur, saturdayReviews: saved.saturdayReviews };
          case 'wizard':
          case 'settings':
            return { ...cur, profile: saved.profile, paypalConfig: saved.paypalConfig, theme: saved.theme };
          default:
            return saved;
        }
      });
      flashStatus(`Reloaded encrypted slice (${screenKey})`);
    } catch {
      flashStatus('Could not decrypt saved slice');
    }
  };

  const handleResetSlice = (screenKey: ScreenKey) => {
    const defaults = createThomasDefaultState();
    setState((cur) => {
      switch (screenKey) {
        case 'goals':
          return { ...cur, projects: defaults.projects, weeklyQuotas: defaults.weeklyQuotas };
        case 'habits':
          return { ...cur, habits: defaults.habits, timeBlocks: defaults.timeBlocks };
        case 'inbox':
          return { ...cur, gmailDigest: defaults.gmailDigest };
        case 'mcp':
          return { ...cur, mcpConnectors: defaults.mcpConnectors };
        case 'ai':
          return { ...cur, aiProviders: defaults.aiProviders };
        case 'saturday':
          return { ...cur, saturdayReviews: defaults.saturdayReviews };
        case 'wizard':
        case 'settings':
          return { ...cur, profile: defaults.profile, paypalConfig: defaults.paypalConfig };
        default:
          return { ...defaults, theme: cur.theme };
      }
    });
    flashStatus(`Reset ${screenKey} to defaults`);
  };

  const handleExportDiskVault = async () => {
    if (!account || !sessionPassword) return;
    try {
      const envelope = await encryptVault(state, sessionPassword, account.email);
      await saveEncryptedVaultToIndexedDB(account.email, envelope);
      const res = await saveVaultToDisk(envelope, `digital-supervisor-${account.email.split('@')[0]}.dsv`);
      setLastSavedAt(envelope.savedAt);
      flashStatus(`Encrypted .dsv written to disk (${res.fileName})`);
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
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) => {
        if (p.id !== projectId) return p;
        const milestones = p.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
        const doneCount = milestones.filter((m) => m.done).length;
        const progressPct = milestones.length
          ? Math.round((doneCount / milestones.length) * 100)
          : p.progressPct;
        return { ...p, milestones, progressPct };
      }),
    }));
  };

  const toggleTimeBlock = (id: string) => {
    setState((s) => ({
      ...s,
      timeBlocks: s.timeBlocks.map((tb) =>
        tb.id === id ? { ...tb, done: !tb.done } : tb
      ),
    }));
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
          hasIndexedDbSnapshot={hasStoredVault}
          savedAt={storedVaultSavedAt}
          busy={reloadBusy}
          error={reloadError}
          onApproveIndexedDb={handleApproveIndexedDb}
          onApproveDiskFile={handleApproveDiskFile}
          onDeclineStartFresh={() => setShowReloadModal(false)}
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
              AI: {state.aiProviders.filter((p) => p.isDefault).map((p) => p.name).join(' + ') || 'Claude + Gemini'}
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
                          onClick={() =>
                            setState((s) => ({
                              ...s,
                              weeklyQuotas: s.weeklyQuotas.map((item) =>
                                item.id === q.id
                                  ? { ...item, completedThisWeek: item.completedThisWeek + 1 }
                                  : item
                              ),
                            }))
                          }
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
                      <div className="eyebrow">Deadline: {proj.deadline} · {proj.category.toUpperCase()}</div>
                      <h2 style={{ fontSize: '1.2rem', marginTop: 2 }}>{proj.name}</h2>
                    </div>
                    <span className="pill pill-brass font-mono">{proj.progressPct}% Complete</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    {proj.statusNote}
                  </p>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${proj.progressPct}%` }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {proj.milestones.map((m) => (
                      <label
                        key={m.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          padding: 10,
                          borderRadius: 9,
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-hairline)',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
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
                        </div>
                        <span className="pill font-mono">{m.dueDate}</span>
                      </label>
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
                        setState((s) => ({
                          ...s,
                          projects: s.projects.map((p) =>
                            p.id === proj.id
                              ? {
                                  ...p,
                                  milestones: [
                                    ...p.milestones,
                                    {
                                      id: `ms-${Date.now()}`,
                                      title: text,
                                      dueDate: p.deadline,
                                      done: false,
                                      priority: 'high',
                                    },
                                  ],
                                }
                              : p
                          ),
                        }));
                        setNewMilestoneText((prev) => ({ ...prev, [proj.id]: '' }));
                      }}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              ))}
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
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          gmailDigest: s.gmailDigest.map((g) =>
                            g.id === mail.id ? { ...g, handled: !g.handled } : g
                          ),
                        }))
                      }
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
                  setState((s) => ({
                    ...s,
                    gmailDigest: [
                      {
                        id: `mail-${Date.now()}`,
                        from: newEmailFrom.trim() || 'Manual Entry',
                        subject: newEmailSubject.trim(),
                        date: new Date().toLocaleString(),
                        priority: 'high',
                        pillarTag: 'Priority',
                        actionRequired: newEmailAction.trim() || 'Review & reply.',
                        handled: false,
                      },
                      ...s.gmailDigest,
                    ],
                  }));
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
              onAddReview={(rev) =>
                setState((s) => ({
                  ...s,
                  saturdayReviews: [rev, ...s.saturdayReviews],
                }))
              }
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

          {/* SCREEN 9: SETTINGS & PAYPAL */}
          {screen === 'settings' && (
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
