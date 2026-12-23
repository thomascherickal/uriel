import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { AiProviderConfig } from '../../types';
import type { AssistantTarget } from '../../lib/ai/assistant';
import { AssistantEnginePicker } from './AssistantEnginePicker';

interface RetryWithModelProps {
  question: string;
  providers: AiProviderConfig[];
  onRetry: (question: string, target: AssistantTarget) => void;
}

/** After a rate limit: pick another model from the same list and ask the same question again. */
export const RetryWithModel: React.FC<RetryWithModelProps> = ({ question, providers, onRetry }) => {
  const [choice, setChoice] = useState<AssistantTarget>('auto');
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 8, whiteSpace: 'normal' }}>
      <AssistantEnginePicker target={choice} providers={providers} onChange={setChoice} label="Model to retry with" />
      <button type="button" className="btn btn-primary btn-sm" onClick={() => onRetry(question, choice)}><RotateCcw size={13} /> Retry with this model</button>
    </div>
  );
};
