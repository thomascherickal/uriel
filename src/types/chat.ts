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
}
