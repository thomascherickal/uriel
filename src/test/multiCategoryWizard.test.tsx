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

    expect(screen.getByText(/0 Selected · 300 Shown/i)).toBeInTheDocument();

    const legalBtn = screen.getByRole('button', { name: /^Legal$/i });
    const freelanceBtn = screen.getByRole('button', { name: /^Freelance$/i });
    const consultantBtn = screen.getByRole('button', { name: /^Consultant$/i });
    const musiciansBtn = screen.getByRole('button', { name: /^Musicians$/i });

    await user.click(legalBtn);
    expect(legalBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/0 Selected · 12 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Corporate & M&A Attorney/i })).toBeInTheDocument();

    await user.click(freelanceBtn);
    await user.click(consultantBtn);
    expect(screen.getByText(/0 Selected · 36 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Freelance Full-Stack Developer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cybersecurity & vCISO Consultant/i })).toBeInTheDocument();

    await user.click(musiciansBtn);
    expect(musiciansBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/0 Selected · 48 Shown/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Classical Violinist/i })).toBeInTheDocument();

    await user.click(legalBtn);
    expect(legalBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/0 Selected · 36 Shown/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^All$/i }));
    expect(screen.getByText(/0 Selected · 300 Shown/i)).toBeInTheDocument();
  });
});
