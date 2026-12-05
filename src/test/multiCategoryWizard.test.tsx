import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createBlankSupervisorState } from '../data/presets';
import { PhaseIdentity } from '../components/wizard/PhaseIdentity';

describe('Multi-Category Preset Selection & Musicians Category UI', () => {
  it('filters across multiple selected categories simultaneously and resets via All', async () => {
    const user = userEvent.setup();
    const state = createBlankSupervisorState();
    const onToggle = vi.fn();
    render(
      <PhaseIdentity
        profile={state.profile}
        selectedPresetIds={[]}
        onTogglePreset={onToggle}
        onClearPresets={vi.fn()}
        onChangeProfile={vi.fn()}
      />
    );

    expect(screen.getByText(/0 Selected · 100 Shown/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Legal, Policy & Civic/i })).not.toBeInTheDocument();

    const musiciansBtn = screen.getByRole('button', { name: /^Musicians$/i });
    const engBtn = screen.getByRole('button', { name: /^Engineering & Security$/i });

    await user.click(musiciansBtn);
    expect(musiciansBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/0 Selected · 10 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Classical Violinist/i })).toBeInTheDocument();

    await user.click(engBtn);
    expect(engBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/0 Selected · 20 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Classical Violinist/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Rust Systems Engineer/i })).toBeInTheDocument();

    await user.click(musiciansBtn);
    expect(musiciansBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/0 Selected · 10 Shown/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^All$/i }));
    expect(screen.getByText(/0 Selected · 100 Shown/i)).toBeInTheDocument();
  });
});
