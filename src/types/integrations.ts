export interface GmailDigestItem {
  id: string;
  from: string;
  subject: string;
  date: string;
  priority: 'urgent' | 'high' | 'normal';
  pillarTag: string;
  actionRequired: string;
  handled: boolean;
}

export interface McpRecord {
  id: string;
  title: string;
  status: string;
  updatedAt: string;
  payload: string;
}

export interface McpConnector {
  id: string;
  name: string;
  category:
    | 'Workspace & Docs'
    | 'Engineering & DevOps'
    | 'Communication'
    | 'Design & Media'
    | 'Data & Cloud'
    | 'Business & Ops';
  description: string;
  mcpServerId: string;
  aiVendor?: AiProviderId;
  grantedAiServices?: AiProviderId[];
  connected: boolean;
  permissionGranted: boolean;
  crudPermissions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
  endpointUrl: string;
  apiKey: string;
  lastSyncedAt: string | null;
  records: McpRecord[];
}

export type AiProviderId =
  | 'claude'
  | 'gemini'
  | 'chatgpt'
  | 'openrouter'
  | 'opencode'
  | 'grok'
  | 'deepseek'
  | 'mistral'
  | 'perplexity'
  | 'groq'
  | 'together'
  | 'cohere'
  | 'ollama'
  | 'llamacpp'
  | 'lmstudio'
  | 'unsloth';

export interface AiProviderConfig {
  id: AiProviderId;
  name: string;
  vendor: string;
  defaultModel: string;
  availableModels?: string[];
  modelsEndpointUrl?: string;
  endpointUrl: string;
  apiKey: string;
  permissionGranted: boolean;
  isDefault: boolean;
  browserDirectSupported: boolean;
  lastTestedAt: string | null;
  customSystemDirective: string;
}

export interface GistSyncConfig {
  gistId: string;
  githubToken: string;
  lastSyncedAt: string | null;
}
