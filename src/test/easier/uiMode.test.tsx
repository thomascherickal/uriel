import { fireEvent, render, screen } from '@testing-library/react';
import type { AiProviderConfig } from '../../types';
import { describe, expect, it, vi } from 'vitest';
import { AdvancedOnly, UiModeContext } from '../../components/common/UiMode';
import { InterfaceCard } from '../../components/views/InterfaceCard';
import { createThomasDefaultState } from '../../data/presets';
import { TopbarActions } from '../../components/shell/TopbarActions';

describe('Basic and Advanced mode', () => {
  it('shows expert controls straight away in Advanced, and behind one click in Basic', () => {
    const { rerender } = render(<AdvancedOnly title="tools"><button>Expert</button></AdvancedOnly>);
    expect(screen.getByText('Expert')).toBeTruthy();
    expect(screen.queryByText(/Show advanced options/)).toBeNull();
    rerender(<UiModeContext.Provider value="basic"><AdvancedOnly title="tools"><button>Expert</button></AdvancedOnly></UiModeContext.Provider>);
    expect(screen.getByText('Show advanced options: tools')).toBeTruthy();
    expect(screen.getByText('Expert')).toBeTruthy();
  });

  it('switches mode and tooltips from the Interface card', () => {
    const onChange = vi.fn();
    const profile = createThomasDefaultState().profile;
    const { rerender } = render(<InterfaceCard profile={{ ...profile, uiMode: undefined, showTooltips: undefined }} onChange={onChange} />);
    expect((screen.getByLabelText('Screen detail') as HTMLSelectElement).value).toBe('basic');
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
    fireEvent.change(screen.getByLabelText('Screen detail'), { target: { value: 'advanced' } });
    expect(onChange).toHaveBeenCalledWith({ uiMode: 'advanced' });
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith({ showTooltips: false });
    rerender(<InterfaceCard profile={{ ...profile, uiMode: 'advanced', showTooltips: false }} onChange={onChange} />);
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
  });

  it('labels the top bar button with the current and the other mode', () => {
    const noop = vi.fn(); const onToggleMode = vi.fn();
    const props = { theme: 'dark', aiProviders: [] as AiProviderConfig[], pendingVoiceAction: null, onOpenPalette: noop, onOpenAssistant: noop, onVoiceTranscript: noop, onVoiceError: noop, onConfirmVoice: noop, onCancelVoice: noop, onToggleTheme: noop, onSetTheme: noop, onToggleMode, showTooltips: true, onToggleTooltips: noop } as const;
    const { rerender } = render(<TopbarActions {...props} uiMode="basic" />);
    fireEvent.click(screen.getByLabelText('Basic mode. Switch to Advanced'));
    expect(onToggleMode).toHaveBeenCalled();
    rerender(<TopbarActions {...props} uiMode="advanced" />);
    expect(screen.getByLabelText('Advanced mode. Switch to Basic').textContent).toBe('Advanced mode');
  });
});
