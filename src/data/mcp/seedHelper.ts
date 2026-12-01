import type { AiProviderId, McpConnector } from '../../types';
import type { McpToolSeed } from './types';

export type CompactSeedRow = [
  id: string,
  name: string,
  mcpServerId: string,
  description: string,
  aiVendor?: AiProviderId,
];

export function expandSeeds(
  category: McpConnector['category'],
  rows: CompactSeedRow[],
): McpToolSeed[] {
  return rows.map(([id, name, mcpServerId, description, aiVendor]) => ({
    id,
    name,
    category,
    mcpServerId,
    description,
    aiVendor,
  }));
}
