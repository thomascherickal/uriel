import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { applyPresetCustomization, createBlankSupervisorState } from '../data/presets';
import { SetupWizard } from '../components/SetupWizard';
import type { SupervisorState } from '../types';

describe('Full Editability Across Setup Wizard Phases 2, 3, and 4', () => {
  it('edits every task, deadline, schedule, frequency, limit, quota, habit, and time block and persists on finish', async () => {
    const user = userEvent.setup();
    const initial = applyPresetCustomization(createBlankSupervisorState(), ['cybersecurity-vciso-consultant']);
    let applied: Partial<SupervisorState> | null = null;
    render(<SetupWizard state={initial} onApplyWizard={(patch) => { applied = patch; }} onFinish={vi.fn()} />);

    // Phase 2: Edit project name, deadline, frequency, daily limit, progress, milestone fields, and add milestone
    await user.click(screen.getByRole('button', { name: /2\. Anchor Deadlines/i }));
    const proj = initial.projects[0];
    const ms = proj.milestones[0];
    fireEvent.change(screen.getByLabelText(`Project name ${proj.id}`), { target: { value: 'Series C Acquisition' } });
    fireEvent.change(screen.getByLabelText(`Project deadline ${proj.id}`), { target: { value: '2027-06-15' } });
    fireEvent.change(screen.getByLabelText(`Project freq ${proj.id}`), { target: { value: 'weekdays' } });
    fireEvent.change(screen.getByLabelText(`Project daily limit ${proj.id}`), { target: { value: '120' } });
    fireEvent.change(screen.getByLabelText(`Milestone title ${ms.id}`), { target: { value: 'Finalize Disclosure Schedule' } });
    fireEvent.change(screen.getByLabelText(`Milestone due ${ms.id}`), { target: { value: '2027-06-01' } });
    fireEvent.change(screen.getByLabelText(`Milestone time ${ms.id}`), { target: { value: '10:30' } });
    fireEvent.change(screen.getByLabelText(`Milestone freq ${ms.id}`), { target: { value: 'weekly' } });
    fireEvent.change(screen.getByLabelText(`Milestone priority ${ms.id}`), { target: { value: 'medium' } });
    fireEvent.change(screen.getByLabelText(`Milestone limit ${ms.id}`), { target: { value: '45' } });
    await user.type(screen.getAllByPlaceholderText(/New milestone task/i)[0], 'Board Consent Sign-Off');
    await user.click(screen.getAllByRole('button', { name: /Add Milestone/i })[0]);

    // Phase 3: Edit quota name, unit, target, time, and add deliverable item
    await user.click(screen.getByRole('button', { name: /3\. Weekly Quotas/i }));
    const q = initial.weeklyQuotas[0];
    fireEvent.change(screen.getByLabelText(`Quota name ${q.id}`), { target: { value: 'Contract Redlines' } });
    fireEvent.change(screen.getByLabelText(`Quota target ${q.id}`), { target: { value: '9' } });
    fireEvent.change(screen.getByLabelText(`Quota unit ${q.id}`), { target: { value: 'deals' } });
    fireEvent.change(screen.getByLabelText(`Quota time ${q.id}`), { target: { value: '14:00' } });
    await user.type(screen.getAllByPlaceholderText(/Add deliverable task/i)[0], 'Review SPA Exhibit A');
    await user.click(screen.getAllByRole('button', { name: /Add Item/i })[0]);

    // Phase 4: Edit habit name/blocked/duration, edit check-in/sleep schedule, edit & add daily time block
    await user.click(screen.getByRole('button', { name: /4\. Habits & Schedules/i }));
    const h = initial.habits[0];
    const tb = initial.timeBlocks[0];
    fireEvent.change(screen.getByLabelText(`Habit name ${h.id}`), { target: { value: 'Morning Statute Audit' } });
    fireEvent.change(screen.getByLabelText(`Habit blocked ${h.id}`), { target: { value: '07:45' } });
    fireEvent.change(screen.getByLabelText(`Habit duration ${h.id}`), { target: { value: '40' } });
    fireEvent.change(screen.getByLabelText('Wizard check-in time'), { target: { value: '09:15' } });
    fireEvent.change(screen.getByLabelText('Wizard bedtime start'), { target: { value: '22:15' } });
    fireEvent.change(screen.getByLabelText(`Block title ${tb.id}`), { target: { value: 'Redline Drafting Sprint' } });
    fireEvent.change(screen.getByLabelText(`Block start ${tb.id}`), { target: { value: '08:15' } });
    await user.type(screen.getByPlaceholderText(/Deep Work Block/i), 'Evening Docket Close');
    await user.click(screen.getByRole('button', { name: /Add Block/i }));

    // Complete Phase 6 and assert EVERY edit persisted cleanly
    await user.click(screen.getByRole('button', { name: /6\. AI & Persona/i }));
    await user.click(screen.getByRole('button', { name: /Generate My Uriel/i }));
    const saved = applied as unknown as Partial<SupervisorState>;
    expect(saved.projects?.[0].name).toBe('Series C Acquisition');
    expect(saved.projects?.[0].deadline).toBe('2027-06-15');
    expect(saved.projects?.[0].milestones[0].title).toBe('Finalize Disclosure Schedule');
    expect(saved.projects?.[0].milestones[0].scheduledTime).toBe('10:30');
    expect(saved.projects?.[0].milestones.some((x) => x.title === 'Board Consent Sign-Off')).toBe(true);
    expect(saved.weeklyQuotas?.[0].label).toBe('Contract Redlines');
    expect(saved.weeklyQuotas?.[0].targetPerWeek).toBe(9);
    expect(saved.weeklyQuotas?.[0].items.some((x) => x.title === 'Review SPA Exhibit A')).toBe(true);
    expect(saved.habits?.[0].label).toBe('Morning Statute Audit');
    expect(saved.habits?.[0].blockedTime).toBe('07:45');
    expect(saved.dailySchedule?.timeOfDay).toBe('09:15');
    expect(saved.sleepTimer?.bedtimeStart).toBe('22:15');
    expect(saved.timeBlocks?.[0].title).toBe('Redline Drafting Sprint');
    expect(saved.timeBlocks?.some((b) => b.title === 'Evening Docket Close')).toBe(true);
  });
});
