import type { FocusSession, SupervisorState } from '../types';

export interface CompleteFocusInput {
  targetType: 'project' | 'habit';
  targetId: string;
  targetLabel: string;
  durationMinutes: number;
  distractions: number;
  notes?: string;
  now?: Date;
}

export function completeFocusSession(
  state: SupervisorState,
  input: CompleteFocusInput
): SupervisorState {
  const now = input.now ?? new Date();
  const safeMins = Math.max(1, Math.round(input.durationMinutes));
  const session: FocusSession = {
    id: `foc-${now.getTime()}`,
    targetType: input.targetType,
    targetId: input.targetId,
    targetLabel: input.targetLabel,
    durationMinutes: safeMins,
    distractions: Math.max(0, Math.round(input.distractions)),
    completedAt: now.toISOString(),
    notes: input.notes?.trim() || undefined,
  };

  const habits =
    input.targetType === 'habit'
      ? state.habits.map((h) => {
          if (h.id !== input.targetId) return h;
          const credit = h.unit === 'mins' ? safeMins : 1;
          return { ...h, currentValue: h.currentValue + credit };
        })
      : state.habits;

  const projects =
    input.targetType === 'project'
      ? state.projects.map((p) => {
          if (p.id !== input.targetId) return p;
          const boost = Math.min(10, Math.max(1, Math.round(safeMins / 15)));
          return { ...p, progressPct: Math.min(100, p.progressPct + boost) };
        })
      : state.projects;

  return {
    ...state,
    habits,
    projects,
    focusSessions: [session, ...(state.focusSessions ?? [])],
  };
}

export function playFocusChime(): boolean {
  const win = globalThis as unknown as {
    AudioContext?: new () => {
      currentTime: number;
      destination: AudioNode;
      createOscillator: () => {
        type: OscillatorType;
        frequency: { setValueAtTime: (v: number, t: number) => void };
        connect: (node: AudioNode) => void;
        start: () => void;
        stop: (t: number) => void;
      };
      createGain: () => {
        gain: { setValueAtTime: (v: number, t: number) => void };
        connect: (node: AudioNode) => void;
      };
    };
  };
  if (typeof win.AudioContext !== 'function') return false;
  const ctx = new win.AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(528, ctx.currentTime);
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  osc.connect(gain as unknown as AudioNode);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.35);
  return true;
}
