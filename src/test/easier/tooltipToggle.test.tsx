import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ModeControls } from '../../components/shell/ModeControls';

describe('tooltips switch beside the mode selector', () => {
  it('shows the state and toggles both controls', () => {
    const onToggleMode = vi.fn(); const onToggleTooltips = vi.fn();
    const { rerender } = render(<ModeControls uiMode="basic" showTooltips onToggleMode={onToggleMode} onToggleTooltips={onToggleTooltips} />);
    expect(screen.getByText('Tips on')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Tooltips on. Switch off'));
    fireEvent.click(screen.getByLabelText('Basic mode. Switch to Advanced'));
    expect(onToggleTooltips).toHaveBeenCalled();
    expect(onToggleMode).toHaveBeenCalled();
    rerender(<ModeControls uiMode="advanced" showTooltips={false} onToggleMode={onToggleMode} onToggleTooltips={onToggleTooltips} />);
    expect(screen.getByText('Tips off')).toBeTruthy();
    expect(screen.getByLabelText('Tooltips off. Switch on')).toBeTruthy();
    expect(screen.getByLabelText('Advanced mode. Switch to Basic')).toBeTruthy();
  });
});
