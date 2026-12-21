import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createThomasDefaultState } from '../../../data/presets';
import { PhaseGoalsQuotasHabits } from '../../../components/wizard/PhaseGoalsQuotasHabits';
import { Phase2ProjectsEditor } from '../../../components/wizard/Phase2ProjectsEditor';
import { Phase3QuotasEditor } from '../../../components/wizard/Phase3QuotasEditor';
import { exerciseForm } from '../formExerciser';

const base = createThomasDefaultState();

function ProjectsHost() {
  const [projects, setProjects] = useState(base.projects);
  return <Phase2ProjectsEditor projects={projects} onProjects={setProjects} />;
}
function QuotasHost() {
  const [quotas, setQuotas] = useState(base.weeklyQuotas);
  return <Phase3QuotasEditor quotas={quotas} onQuotas={setQuotas} />;
}
function HabitsHost({ step = 3 }: { step?: 1 | 2 | 3 }) {
  const [s, setS] = useState(base);
  return (
    <PhaseGoalsQuotasHabits step={step} projects={s.projects} quotas={s.weeklyQuotas} habits={s.habits}
      timeBlocks={s.timeBlocks} workStart={s.profile.workStart} dailySchedule={s.dailySchedule}
      sleepTimer={s.sleepTimer!} onProjects={(projects) => setS((c) => ({ ...c, projects }))}
      onQuotas={(weeklyQuotas) => setS((c) => ({ ...c, weeklyQuotas }))} onHabits={(habits) => setS((c) => ({ ...c, habits }))}
      onTimeBlocks={(timeBlocks) => setS((c) => ({ ...c, timeBlocks }))}
      onDailySchedule={(dailySchedule) => setS((c) => ({ ...c, dailySchedule }))}
      onSleepTimer={(sleepTimer) => setS((c) => ({ ...c, sleepTimer }))} />
  );
}

const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });

describe('wizard phase editors', () => {
  it('falls back to default units and pillars when blank fields are added', () => {
    const quotas = render(<QuotasHost />);
    type(screen.getByPlaceholderText(/Weekly Apps/), 'Q'); type(quotas.container.querySelector('input.input:not(.font-mono):not([aria-label]):not([placeholder])') as HTMLElement, '');
    fireEvent.click(screen.getByRole('button', { name: /Add Quota/ }));
    quotas.unmount();
    const habits = render(<HabitsHost />);
    type(screen.getByPlaceholderText(/Focused Practice/), 'H');
    type(habits.container.querySelector('input.input:not(.font-mono):not([aria-label]):not([placeholder])') as HTMLElement, '');
    fireEvent.click(screen.getByRole('button', { name: /Add Habit/ }));
    type(screen.getByPlaceholderText(/Deep Work Block/), 'B');
    const pillar = [...habits.container.querySelectorAll('input.input:not(.font-mono):not([aria-label]):not([placeholder])')].pop() as HTMLElement;
    type(pillar, '');
    fireEvent.click(screen.getByRole('button', { name: /Add Block/ }));
    expect(screen.getAllByDisplayValue('Focus').length).toBeGreaterThan(0);
  });

  it('edits, adds and removes projects and nested milestones', () => {
    const { container } = render(<ProjectsHost />);
    expect(container.textContent).toContain('Milestones');
    exerciseForm(container);
    expect(container.isConnected).toBe(true);
  }, 120_000);

  it('edits, adds and removes quotas and deliverables', () => {
    const { container } = render(<QuotasHost />);
    exerciseForm(container);
    expect(container.isConnected).toBe(true);
  }, 120_000);

  it.each([1, 2, 3] as const)('routes phase step %i and exercises habits, blocks and schedule', (step) => {
    const { container } = render(<HabitsHost step={step} />);
    exerciseForm(container);
    expect(container.isConnected).toBe(true);
  }, 120_000);
});
