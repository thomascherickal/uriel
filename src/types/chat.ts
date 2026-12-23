/** A change the assistant proposes. Nothing happens until the user approves it. */
export interface ProposedChange {
  command: string;
  label: string;
  /** What happened when an approved change ran. */
  outcome?: string;
  status: 'pending' | 'approved' | 'dismissed';
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  providerName?: string;
  timestamp: string;
  changes?: ProposedChange[];
  /** Set when the AI was rate limited: the question, so it can be asked again with another model. */
  retry?: { question: string };
  /** The AI did not answer: the text is the error, never a made-up reply. */
  error?: boolean;
}
