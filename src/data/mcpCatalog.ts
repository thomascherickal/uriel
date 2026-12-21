import type { McpConnector } from '../types';
import { AI_PRODUCT_MCP_SEEDS } from './mcp/aiProducts';
import { WORKSPACE_MCP_SEEDS } from './mcp/workspace';
import { ENGINEERING_MCP_SEEDS } from './mcp/engineering';
import { CLOUD_BIZ_MCP_SEEDS } from './mcp/cloudAndBiz';
import { DEVOPS_INFRA_MCP_SEEDS } from './mcp/devopsAndInfra';
import { DATA_AI_MCP_SEEDS } from './mcp/dataAndAi';
import { COMMS_DESIGN_MCP_SEEDS } from './mcp/commsAndDesign';
import { BUSINESS_OPS_MCP_SEEDS } from './mcp/businessAndOps';

const NOW = '2026-12-01T15:15:00+05:30';
const ALL_SEEDS = [
  ...AI_PRODUCT_MCP_SEEDS, ...WORKSPACE_MCP_SEEDS, ...ENGINEERING_MCP_SEEDS,
  ...CLOUD_BIZ_MCP_SEEDS, ...DEVOPS_INFRA_MCP_SEEDS, ...DATA_AI_MCP_SEEDS,
  ...COMMS_DESIGN_MCP_SEEDS, ...BUSINESS_OPS_MCP_SEEDS,
];

export function createDefaultMcpConnectors(): McpConnector[] {
  return ALL_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    category: seed.category,
    description: seed.description,
    mcpServerId: seed.mcpServerId,
    aiVendor: seed.aiVendor,
    grantedAiServices: [], // AIs are opt-in: grants are added by syncMcpPermissionsForConnectedAi
    connected: Boolean(seed.connected),
    permissionGranted: Boolean(seed.connected),
    crudPermissions: { create: true, read: true, update: true, delete: false },
    endpointUrl: `mcp://${seed.mcpServerId}`,
    apiKey: '',
    lastSyncedAt: seed.connected ? NOW : null,
    records: (seed.sampleRecords ?? []).map((r, idx) => ({
      id: `${seed.id}-rec-${idx + 1}`,
      title: r.title,
      status: r.status,
      updatedAt: NOW,
      payload: r.payload,
    })),
  }));
}

export function buildAntigravityMcpBridgeJson(connectors: McpConnector[]): string {
  const active = connectors.filter((c) => c.connected && c.permissionGranted);
  return JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      managedBy: 'Uriel PWA',
      antigravityCrudBridge: true,
      activeServers: active.map((c) => ({
        id: c.id,
        name: c.name,
        mcpServerId: c.mcpServerId,
        endpoint: c.endpointUrl,
        crud: c.crudPermissions,
        recordCount: c.records.length,
      })),
    },
    null,
    2
  );
}
