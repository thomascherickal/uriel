import { useState } from 'react';
import type { ScreenKey, SupervisorState } from '../types';
import { executeCommandAction } from '../services/commandExecutor';
import type { CommandAction } from '../services/commandParser';
import { routeVoiceTranscript } from '../services/voice/voiceRouter';
import { resolveTargetForScreen, type ExplorerNodeTarget } from '../services/explorerTree';

interface UseAssistantAndVoiceArgs {
  state: SupervisorState;
  activeScreen: ScreenKey;
  setState: React.Dispatch<React.SetStateAction<SupervisorState>>;
  setTarget: React.Dispatch<React.SetStateAction<ExplorerNodeTarget>>;
  setFocusMinutes: (minutes: number) => void;
  saveSlice: (screen: ScreenKey) => Promise<void>;
  flashStatus: (msg: string) => void;
}

export function useAssistantAndVoice(args: UseAssistantAndVoiceArgs) {
  const [showPalette, setShowPalette] = useState(false);
  const [showAssistant, setShowAssistant] = useState(true);
  const [assistantPrompt, setAssistantPrompt] = useState<string | null>(null);
  const [pendingVoice, setPendingVoice] = useState<CommandAction | null>(null);

  const runCmd = (act: CommandAction) => {
    const res = executeCommandAction(args.state, act);
    args.setState(res.nextState);
    if (res.navigateTo) args.setTarget(resolveTargetForScreen(res.navigateTo, res.nextState));
    if (res.focusMinutes) args.setFocusMinutes(res.focusMinutes);
    if (res.triggerSave) void args.saveSlice(args.activeScreen);
    args.flashStatus(res.message);
    return res.message;
  };

  const openAiWith = (q: string) => { setAssistantPrompt(q); setShowAssistant(true); };

  const handleVoice = (text: string) => {
    const routed = routeVoiceTranscript(text);
    if (routed.kind === 'execute') runCmd(routed.action);
    else if (routed.kind === 'confirm') setPendingVoice(routed.action);
    else openAiWith(routed.question);
  };

  const confirmVoice = () => { if (pendingVoice) runCmd(pendingVoice); setPendingVoice(null); };
  const closeAssistant = () => { setShowAssistant(false); setAssistantPrompt(null); };

  return {
    showPalette, setShowPalette, showAssistant, setShowAssistant,
    assistantPrompt, pendingVoice, setPendingVoice,
    runCmd, openAiWith, handleVoice, confirmVoice, closeAssistant,
  };
}
