import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createBlankSupervisorState } from '../data/presets';
import { PhaseIdentity } from '../components/wizard/PhaseIdentity';

describe('Single-Category Filter, Multi-Role Selection & Musicians Category UI', () => {
  it('shows one category at a time and resets via All', async () => {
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

    expect(screen.getByText(/0 Selected · 200 Shown/i)).toBeInTheDocument();

    const sportsBtn = screen.getByRole('button', { name: /^Sports & Performance$/i });
    const freelanceBtn = screen.getByRole('button', { name: /^Freelance$/i });
    const consultantBtn = screen.getByRole('button', { name: /^Consultant$/i });
    const musiciansBtn = screen.getByRole('button', { name: /^Musicians$/i });

    await user.click(sportsBtn);
    expect(sportsBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/0 Selected · 20 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Cricketer/i })).toBeInTheDocument();

    await user.click(freelanceBtn);
    expect(sportsBtn).toHaveAttribute('aria-pressed', 'false');
    expect(freelanceBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/0 Selected · 20 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Freelance Full-Stack Developer/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Cricketer/i })).toBeNull();

    await user.click(consultantBtn);
    await user.click(musiciansBtn);
    expect(musiciansBtn).toHaveAttribute('aria-pressed', 'true');
    expect(consultantBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/0 Selected · 20 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Classical Violinist/i })).toBeInTheDocument();

    await user.click(musiciansBtn);
    expect(musiciansBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/0 Selected · 200 Shown/i)).toBeInTheDocument();

    await user.click(sportsBtn);
    await user.click(screen.getByRole('button', { name: /^All$/i }));
    expect(screen.getByText(/0 Selected · 200 Shown/i)).toBeInTheDocument();
  });
});
