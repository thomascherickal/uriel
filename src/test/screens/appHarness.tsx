// Shared harness for App.tsx: child screens are stubbed so every callback App wires
// up can be invoked directly. Import this file before importing App.
import { vi } from 'vitest';

export type AnyProps = Record<string, (...args: unknown[]) => unknown> & Record<string, unknown>;
export const props: Record<string, AnyProps> = {};
const stub = (name: string) => (p: AnyProps) => { props[name] = p; return null; };

export const reload = { value: {} as Record<string, unknown> };
export const rhythm = { value: { showSleepBanner: false, inSleepWindow: false } };

export function resetHarness(over: Record<string, unknown> = {}) {
  for (const k of Object.keys(props)) delete props[k];
  reload.value = {
    account: { email: 'me@uriel.app' }, legacyPassword: null, started: true, showReloadModal: false,
    hasStoreVault: true, hasIdbVault: false, storedSavedAt: null, reloadBusy: false, reloadError: null,
    needsLegacyPassword: false, setShowReloadModal: vi.fn(), start: vi.fn(), approveReload: vi.fn(),
    approveCreateVault: vi.fn(), showSplash: vi.fn(), ...over,
  };
  rhythm.value = { showSleepBanner: false, inSleepWindow: false };
}

vi.mock('../../hooks/useVaultReload', () => ({ useVaultReload: (...a: unknown[]) => { props.useVaultReload = { args: a } as unknown as AnyProps; return reload.value; } }));
vi.mock('../../hooks/useRhythmTimers', () => ({ useRhythmTimers: (p: AnyProps) => { props.useRhythmTimers = p; return rhythm.value; } }));
vi.mock('../../components/SplashScreen', () => ({ SplashScreen: stub('SplashScreen') }));
vi.mock('../../components/VaultReloadModal', () => ({ VaultReloadModal: stub('VaultReloadModal') }));
vi.mock('../../components/ScreenPersistenceBar', () => ({ ScreenPersistenceBar: stub('ScreenPersistenceBar') }));
vi.mock('../../components/DailyCheckInModal', () => ({ DailyCheckInModal: stub('DailyCheckInModal') }));
vi.mock('../../components/command/CommandPaletteModal', () => ({ CommandPaletteModal: stub('CommandPaletteModal') }));
vi.mock('../../components/assistant/AiAssistantDrawer', () => ({ AiAssistantDrawer: stub('AiAssistantDrawer') }));
vi.mock('../../components/shell/TopbarActions', () => ({ TopbarActions: stub('TopbarActions') }));
vi.mock('../../components/sleep/SleepReminderBanner', () => ({ SleepReminderBanner: stub('SleepReminderBanner') }));
vi.mock('../../components/explorer/ProjectExplorer', () => ({ ProjectExplorer: stub('ProjectExplorer') }));
vi.mock('../../components/explorer/DetailPaneRouter', () => ({ DetailPaneRouter: stub('DetailPaneRouter') }));
