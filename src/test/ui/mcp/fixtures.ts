import { createThomasDefaultState } from '../../../data/presets';
import type { McpConnector } from '../../../types';

export const base = createThomasDefaultState();
export const rec = { id: 'r1', title: 'Rec one', status: 'Open', payload: 'p', updatedAt: 'T' };
export const tool = (o: Partial<McpConnector> = {}): McpConnector => ({
  ...base.mcpConnectors[0], id: 't1', name: 'Tool One', connected: false, permissionGranted: false,
  aiVendor: undefined, grantedAiServices: undefined, records: [rec],
  crudPermissions: { create: true, read: true, update: true, delete: true }, ...o,
});
