import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { createDefaultDailySchedule } from '../../services/scheduler/scheduleMath';
import { SaturdayLedgerCard } from '../../components/SaturdayLedgerCard';
import { SaturdayReport } from '../../components/SaturdayReport';
import { SchedulerConfigCard } from '../../components/SchedulerConfigCard';
import { VaultReloadModal } from '../../components/VaultReloadModal';

afterEach(() => vi.useRealTimers());

describe('SaturdayLedgerCard', () => {
  it('scores a review with no pillar scores as 0%', () => {
    const review = { id: 'r1', weekOf: '2026-12-19', pillarScores: {}, wins: 'w', blockers: 'b', nextWeekTargets: 'n', createdAt: '2026-12-19T10:00:00Z' };
    render(<SaturdayLedgerCard reviews={[review]} />);
    expect(screen.getByText(/0%/)).toBeInTheDocument();
  });
});

describe('SaturdayReport', () => {
  it('highlights Saturday and flips to On Pace at high scores', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-19T12:00:00'));
    const { container } = render(<SaturdayReport state={{ ...createThomasDefaultState(), saturdayReviews: [] }} onAddReview={vi.fn()} />);
    expect(screen.getByText(/TODAY IS SATURDAY/)).toBeInTheDocument();
    container.querySelectorAll('input[type="range"]').forEach((r) => fireEvent.change(r, { target: { value: '100' } }));
    expect(screen.getByText('On Pace')).toHaveClass('pill-emerald');
  });
});

describe('SchedulerConfigCard', () => {
  it('defaults the review time to 16:00 when it is missing', () => {
    const schedule = { ...createDefaultDailySchedule(), reviewTimeOfDay: undefined };
    const onChange = vi.fn();
    render(<SchedulerConfigCard schedule={schedule} notifStatus="default" onChange={onChange} onRequestNotif={vi.fn()} />);
    const input = document.getElementById('sched-review-time') as HTMLInputElement;
    expect(input.value).toBe('16:00');
    fireEvent.change(input, { target: { value: '17:30' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ reviewTimeOfDay: '17:30' }));
  });
});

describe('VaultReloadModal', () => {
  const base = { ownerEmail: 'o@x.io', busy: false, onApproveStoreVault: vi.fn(), onApproveDiskFile: vi.fn(), onDeclineStartFresh: vi.fn() };

  it('offers only the browser vault when no store file exists', () => {
    const onIdb = vi.fn();
    render(<VaultReloadModal {...base} hasStoreVaultFile={false} hasIndexedDbSnapshot savedAt={null} error="Wrong password" onApproveIndexedDb={onIdb} />);
    expect(screen.getByText('Encrypted Local Vault Detected')).toBeInTheDocument();
    expect(screen.getByText(/Unknown/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Wrong password');
    const idb = screen.getByText(/Browser Encrypted Vault/).closest('button')!;
    expect(idb).toHaveClass('btn-primary');
    fireEvent.click(idb);
    expect(onIdb).toHaveBeenCalled();
  });

  it('demotes the browser vault when the store file is also present', () => {
    render(<VaultReloadModal {...base} hasStoreVaultFile hasIndexedDbSnapshot savedAt="2026-12-20T09:00:00Z" error={null} onApproveIndexedDb={vi.fn()} />);
    expect(screen.getByText(/Browser Encrypted Vault/).closest('button')).not.toHaveClass('btn-primary');
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
