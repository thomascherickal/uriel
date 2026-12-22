import type { DailyHabit, ScreenKey, SupervisorState } from '../types';
import type { CommandAction } from './commandParser';
import { incrementQuotaInState } from './supervisorState';
import { addCapturedMilestone, logHabit } from './capture';
import { toggledTheme } from '../data/themes';

export interface CommandExecutionResult {
  nextState: SupervisorState;
  navigateTo?: ScreenKey;
  triggerSave?: boolean;
  focusMinutes?: number;
  message: string;
}

function addToHabits(state: SupervisorState, matches: (h: DailyHabit) => boolean, amount: number, message: string, kind: string): CommandExecutionResult {
  if (!state.habits.some(matches)) return { nextState: state, message: `No ${kind} habit found, so nothing was logged` };
  const habits = state.habits.map((h) => (matches(h) ? { ...h, currentValue: h.currentValue + amount } : h));
  return { nextState: { ...state, habits }, message };
}

export function executeCommandAction(
  state: SupervisorState,
  action: CommandAction
): CommandExecutionResult {
  switch (action.type) {
    case 'navigate':
      return { nextState: state, navigateTo: action.screen, message: action.preview };
    case 'toggle-theme':
      return {
        nextState: { ...state, theme: toggledTheme(state.theme) },
        message: 'Theme switched',
      };
    case 'set-theme':
      return { nextState: { ...state, theme: action.theme }, message: `${action.theme} theme on` };
    case 'save-vault':
      return { nextState: state, triggerSave: true, message: 'Saving encrypted vault...' };
    case 'log-skips':
      return addToHabits(state, (h) => h.id === 'hab-skips' || h.unit.toLowerCase().includes('skip'), action.amount, `Logged +${action.amount} skips`, 'jump-rope');
    case 'log-violin':
      return addToHabits(state, (h) => h.id === 'hab-violin' || h.label.toLowerCase().includes('violin'), action.minutes, `Logged +${action.minutes}m violin practice`, 'violin');
    case 'ship-quota': {
      const target = state.weeklyQuotas.find((q) =>
        q.label.toLowerCase().includes(action.keyword)
      );
      if (!target) {
        return { nextState: state, message: `No quota matching "${action.keyword}" found` };
      }
      return {
        nextState: incrementQuotaInState(state, target.id),
        message: `Incremented ${target.label}`,
      };
    }
    case 'log-habit':
      return logHabit(state, action.keyword, action.amount);
    case 'add-milestone': {
      const next = addCapturedMilestone(state, action.title, action.dueDate);
      if (!next) return { nextState: state, message: 'No anchor project available for milestone' };
      return { nextState: next, navigateTo: 'goals', message: action.preview };
    }
    case 'start-focus':
      return {
        nextState: state,
        navigateTo: 'focus',
        focusMinutes: action.minutes,
        message: action.preview,
      };
    default:
      return { nextState: state, message: action.preview };
  }
}
