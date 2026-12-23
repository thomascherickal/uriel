import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createBlankSupervisorState } from '../../data/presets';
import { SetupWizard } from '../../components/SetupWizard';

describe('setup wizard with a vault from before the new role list', () => {
  it('drops role ids that no longer exist, so the count matches the chips', () => {
    const base = createBlankSupervisorState();
    const state = { ...base, profile: { ...base.profile, presetId: 'author', selectedPresetIds: ['author', 'cricketer'] } };
    render(<SetupWizard state={state} onApplyWizard={vi.fn()} onFinish={vi.fn()} />);
    expect(screen.getByText(/1 Selected/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Cricketer/ }).length).toBeGreaterThan(0);
  });
});
