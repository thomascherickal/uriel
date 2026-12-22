import type { ScreenKey, SupervisorState } from '../types';
import type { CommandAction } from './commandParser';
import { incrementQuotaInState } from './supervisorState';
import { addCapturedMilestone, logHabit } from './capture';

export interface CommandExecutionResult {
  nextState: SupervisorState;
  navigateTo?: ScreenKey;
  triggerSave?: boolean;
  focusMinutes?: number;
  message: string;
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
        nextState: { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' },
        message: 'Theme switched',
      };
    case 'save-vault':
      return { nextState: state, triggerSave: true, message: 'Saving encrypted vault...' };
    case 'log-skips':
      return {
        nextState: {
          ...state,
          habits: state.habits.map((h) =>
            h.id === 'hab-skips' || h.unit.toLowerCase().includes('skip')
              ? { ...h, currentValue: h.currentValue + action.amount }
              : h
          ),
        },
        message: `Logged +${action.amount} skips`,
      };
    case 'log-violin':
      return {
        nextState: {
          ...state,
          habits: state.habits.map((h) =>
            h.id === 'hab-violin' || h.label.toLowerCase().includes('violin')
              ? { ...h, currentValue: h.currentValue + action.minutes }
              : h
          ),
        },
        message: `Logged +${action.minutes}m violin practice`,
      };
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
