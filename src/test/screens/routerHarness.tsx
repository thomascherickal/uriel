// Stubs every screen AppScreenRouter can render and records the props it passes.
import { vi } from 'vitest';

export type Props = Record<string, unknown>;
export const seen: Record<string, Props> = {};
const stub = (name: string) => (p: Props) => { seen[name] = p; return null; };
vi.mock('../../components/CommandRail', () => ({ CommandRail: stub('CommandRail') }));
vi.mock('../../components/views/CommandDashboard', () => ({ CommandDashboard: stub('CommandDashboard') }));
vi.mock('../../components/views/GoalProjectCard', () => ({ GoalProjectCard: stub('GoalProjectCard') }));
vi.mock('../../components/views/QuotasEditorCard', () => ({ QuotasEditorCard: stub('QuotasEditorCard') }));
vi.mock('../../components/views/InboxView', () => ({ InboxView: stub('InboxView') }));
vi.mock('../../components/views/SettingsView', () => ({ SettingsView: stub('SettingsView') }));
vi.mock('../../components/focus/FocusCockpit', () => ({ FocusCockpit: stub('FocusCockpit') }));
vi.mock('../../components/HabitsView', () => ({ HabitsView: stub('HabitsView') }));
vi.mock('../../components/sleep/SleepTimerView', () => ({ SleepTimerView: stub('SleepTimerView') }));
vi.mock('../../components/McpHub', () => ({ McpHub: stub('McpHub') }));
vi.mock('../../components/AiHub', () => ({ AiHub: stub('AiHub') }));
vi.mock('../../components/SaturdayReport', () => ({ SaturdayReport: stub('SaturdayReport') }));
vi.mock('../../components/SchedulerView', () => ({ SchedulerView: stub('SchedulerView') }));
vi.mock('../../components/SetupWizard', () => ({ SetupWizard: stub('SetupWizard') }));
