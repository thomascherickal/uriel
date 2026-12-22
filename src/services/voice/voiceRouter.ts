import { parseCommandInput, type CommandAction } from '../commandParser';

export type VoiceRouteResult =
  | { kind: 'execute'; action: CommandAction; transcript: string }
  | { kind: 'confirm'; action: CommandAction; transcript: string }
  | { kind: 'ask-ai'; question: string; transcript: string };

const SAFE_AUTO_EXECUTE = new Set<CommandAction['type']>(['navigate', 'toggle-theme', 'set-theme']);

export function routeVoiceTranscript(transcript: string): VoiceRouteResult {
  const trimmed = transcript.trim();
  const askMatch = trimmed.match(/^(?:hey uriel[, ]+|ask ai[, ]+|ask uriel[, ]+)(.+)$/i);
  if (askMatch) {
    return { kind: 'ask-ai', question: askMatch[1].trim(), transcript: trimmed };
  }
  const parsed = parseCommandInput(trimmed);
  if (parsed.type === 'unknown') {
    return { kind: 'ask-ai', question: trimmed, transcript: trimmed };
  }
  if (SAFE_AUTO_EXECUTE.has(parsed.type)) {
    return { kind: 'execute', action: parsed, transcript: trimmed };
  }
  return { kind: 'confirm', action: parsed, transcript: trimmed };
}
