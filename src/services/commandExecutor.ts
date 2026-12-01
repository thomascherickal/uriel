import type { ScreenKey, SupervisorState } from '../types';
import type { CommandAction } from './commandParser';
import { addMilestoneInState, incrementQuotaInState } from './supervisorState';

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
    case 'add-milestone': {
      const firstProj = state.projects[0];
      if (!firstProj) {
        return { nextState: state, message: 'No anchor project available for milestone' };
      }
      const next = addMilestoneInState(state, firstProj.id, action.title);
      if (action.dueDate) {
        next.projects = next.projects.map((p) => {
          if (p.id !== firstProj.id) return p;
          const lastIdx = p.milestones.length - 1;
          return {
            ...p,
            milestones: p.milestones.map((m, idx) =>
              idx === lastIdx ? { ...m, dueDate: action.dueDate! } : m
            ),
          };
        });
      }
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
