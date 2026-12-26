import React from 'react';
import { Bot, Check, Command, Moon, Sun, X } from 'lucide-react';
import type { AiProviderConfig, ThemeMode, UiMode } from '../../types';
import type { CommandAction } from '../../services/commandParser';
import { getDefaultAiSummary } from '../../services/supervisorState';
import { VoiceDictationButton } from '../voice/VoiceDictationButton';
import { ThemePicker } from './ThemePicker';
import { ModeControls } from './ModeControls';
import { isDarkTheme, nextTheme, themeLabel } from '../../data/themes';

interface TopbarActionsProps {
  theme: ThemeMode;
  aiProviders: AiProviderConfig[];
  pendingVoiceAction: CommandAction | null;
  onOpenPalette: () => void;
  onOpenAssistant: () => void;
  onVoiceTranscript: (transcript: string) => void;
  onVoiceError: (msg: string) => void;
  onConfirmVoice: () => void;
  onCancelVoice: () => void;
  onToggleTheme: () => void;
  uiMode: UiMode;
  onToggleMode: () => void;
  showTooltips: boolean;
  onToggleTooltips: () => void;
  onSetTheme: (theme: ThemeMode) => void;
  onCycleTheme?: () => void;
}

export const TopbarActions: React.FC<TopbarActionsProps> = ({
  theme, aiProviders, pendingVoiceAction, onOpenPalette, onOpenAssistant,
  onVoiceTranscript, onVoiceError, onConfirmVoice, onCancelVoice, onToggleTheme, uiMode, onToggleMode, showTooltips, onToggleTooltips, onSetTheme, onCycleTheme,
}) => (
  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
    {pendingVoiceAction && (
      <div role="status" className="pill pill-brass" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span>Voice: {pendingVoiceAction.preview}</span>
        <button type="button" className="btn btn-sm btn-primary" onClick={onConfirmVoice} aria-label="Confirm voice command"><Check size={12} /></button>
        <button type="button" className="btn btn-sm" onClick={onCancelVoice} aria-label="Cancel voice command"><X size={12} /></button>
      </div>
    )}
    <VoiceDictationButton onTranscript={onVoiceTranscript} onError={onVoiceError} label="Voice command" />
    <button type="button" className="btn btn-sm" onClick={onOpenAssistant} aria-label="Open AI Assistant">
      <Bot size={14} /> Ask AI
    </button>
    <button type="button" className="btn btn-sm" onClick={onOpenPalette} aria-label="Open Command Palette">
      <Command size={14} /> Cmd+K
    </button>
    <span className="pill pill-brass font-mono">AI: {getDefaultAiSummary(aiProviders)}</span>
    <ModeControls uiMode={uiMode} showTooltips={showTooltips} onToggleMode={onToggleMode} onToggleTooltips={onToggleTooltips} />
    <ThemePicker theme={theme} onSetTheme={onSetTheme} />
    {onCycleTheme && (
      <button type="button" className="btn btn-sm" onClick={onCycleTheme} aria-label="Cycle theme" title={`Switch from ${themeLabel(theme)} to ${themeLabel(nextTheme(theme))}`}>
        <span className="theme-cycle-swatch" aria-hidden="true" />
        <span>{themeLabel(theme)} → {themeLabel(nextTheme(theme))}</span>
      </button>
    )}
    <button type="button" className="btn btn-sm" onClick={onToggleTheme} aria-label="Toggle theme">
      {isDarkTheme(theme) ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  </div>
);
