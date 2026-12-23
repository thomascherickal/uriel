import React from 'react';
import { MessageSquareText, MessageSquareOff } from 'lucide-react';
import type { UiMode } from '../../types';

interface ModeControlsProps {
  uiMode: UiMode;
  showTooltips: boolean;
  onToggleMode: () => void;
  onToggleTooltips: () => void;
}

/** Basic/Advanced selector with the tooltips switch right beside it. */
export const ModeControls: React.FC<ModeControlsProps> = ({ uiMode, showTooltips, onToggleMode, onToggleTooltips }) => {
  const mode = uiMode === 'basic' ? 'Basic' : 'Advanced';
  const other = uiMode === 'basic' ? 'Advanced' : 'Basic';
  return (
    <>
      <button type="button" className="btn btn-sm" onClick={onToggleMode} aria-label={`${mode} mode. Switch to ${other}`}>{mode} mode</button>
      <button type="button" className="btn btn-sm" onClick={onToggleTooltips} aria-pressed={showTooltips} aria-label={`Tooltips ${showTooltips ? 'on' : 'off'}. Switch ${showTooltips ? 'off' : 'on'}`}>
        {showTooltips ? <MessageSquareText size={14} /> : <MessageSquareOff size={14} />} Tips {showTooltips ? 'on' : 'off'}
      </button>
    </>
  );
};
