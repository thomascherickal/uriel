import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import {
  countVendorProducts, getConnectedAiServiceIds,
  syncMcpPermissionsForConnectedAi, toggleAiServiceMcpPermission,
} from '../services/mcpPermissions';

describe('mcpPermissions for connected AI services', () => {
  it('enables all Claude and Gemini products automatically when connected', () => {
    const state = createThomasDefaultState();
    const connected = getConnectedAiServiceIds(state.aiProviders);
    expect(connected).toContain('claude');
    expect(connected).toContain('gemini');

    const claudeStats = countVendorProducts(state.mcpConnectors, 'claude');
    const geminiStats = countVendorProducts(state.mcpConnectors, 'gemini');
    expect(claudeStats.total).toBeGreaterThanOrEqual(3);
    expect(claudeStats.enabled).toBe(claudeStats.total);
    expect(geminiStats.total).toBeGreaterThanOrEqual(9);
    expect(geminiStats.enabled).toBe(geminiStats.total);
  });

  it('syncs and toggles per-AI-service MCP permissions cleanly', () => {
    const state = createThomasDefaultState();
    const disabled = state.mcpConnectors.map((c) => ({ ...c, connected: false, permissionGranted: false, grantedAiServices: ['claude', 'ollama'] as ('claude' | 'ollama')[], lastSyncedAt: null }));
    const synced = syncMcpPermissionsForConnectedAi(state.aiProviders, disabled);
    expect(countVendorProducts(synced, 'claude').enabled).toBe(countVendorProducts(synced, 'claude').total);
    expect(countVendorProducts(synced, 'gemini').enabled).toBe(countVendorProducts(synced, 'gemini').total);

    const pausedClaude = toggleAiServiceMcpPermission(synced, 'claude', false);
    expect(countVendorProducts(pausedClaude, 'claude').enabled).toBe(0);
    const reEnabledClaude = toggleAiServiceMcpPermission(pausedClaude, 'claude', true);
    expect(countVendorProducts(reEnabledClaude, 'claude').enabled).toBe(countVendorProducts(reEnabledClaude, 'claude').total);

    const bare = state.mcpConnectors.map((c) => ({ ...c, grantedAiServices: undefined, lastSyncedAt: null }));
    expect(syncMcpPermissionsForConnectedAi(state.aiProviders, bare).length).toBe(bare.length);
    expect(toggleAiServiceMcpPermission(bare, 'claude', true).some((c) => c.grantedAiServices?.includes('claude'))).toBe(true);
  });
});
