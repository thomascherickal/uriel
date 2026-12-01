import type { AiProviderId, McpConnector } from '../../types';

export interface McpToolSeed {
  id: string;
  name: string;
  category: McpConnector['category'];
  description: string;
  mcpServerId: string;
  aiVendor?: AiProviderId;
  connected?: boolean;
  sampleRecords?: { title: string; status: string; payload: string }[];
}
