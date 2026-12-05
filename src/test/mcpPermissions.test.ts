import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../data/presets';
import {
  countVendorProducts, getConnectedAiServiceIds,
  syncMcpPermissionsForConnectedAi, toggleAiServiceMcpPermission,
} from '../services/mcpPermissions';

describe('mcpPermissions for connected AI services', () => {
  it('defaults to zero connected AIs and enables Claude/Gemini MCP products once explicitly connected', () => {
    const state = createThomasDefaultState();
    expect(getConnectedAiServiceIds(state.aiProviders)).toEqual([]);

    const enabledAi = state.aiProviders.map((p) => {
      if (p.id === 'claude' || p.id === 'gemini') return { ...p, isDefault: true, permissionGranted: true };
      if (p.id === 'chatgpt') return { ...p, isDefault: false, permissionGranted: true, apiKey: 'sk-test' };
      if (p.id === 'grok') return { ...p, isDefault: false, permissionGranted: true, apiKey: '' };
      return p;
    });
    const synced = syncMcpPermissionsForConnectedAi(enabledAi, state.mcpConnectors);
    const connected = getConnectedAiServiceIds(enabledAi);
    expect(connected).toContain('claude');
    expect(connected).toContain('gemini');
    expect(connected).toContain('chatgpt');
    expect(connected).not.toContain('grok');

    const claudeStats = countVendorProducts(synced, 'claude');
    const geminiStats = countVendorProducts(synced, 'gemini');
    expect(claudeStats.total).toBeGreaterThanOrEqual(3);
    expect(claudeStats.enabled).toBe(claudeStats.total);
    expect(geminiStats.total).toBeGreaterThanOrEqual(9);
    expect(geminiStats.enabled).toBe(geminiStats.total);
  });

  it('syncs and toggles per-AI-service MCP permissions cleanly', () => {
    const state = createThomasDefaultState();
    const enabledAi = state.aiProviders.map((p) =>
      p.id === 'claude' || p.id === 'gemini' ? { ...p, isDefault: true, permissionGranted: true } : p
    );
    const disabled = state.mcpConnectors.map((c) => ({ ...c, connected: false, permissionGranted: false, grantedAiServices: ['claude', 'ollama'] as ('claude' | 'ollama')[], lastSyncedAt: null }));
    const synced = syncMcpPermissionsForConnectedAi(enabledAi, disabled);
    expect(countVendorProducts(synced, 'claude').enabled).toBe(countVendorProducts(synced, 'claude').total);
    expect(countVendorProducts(synced, 'gemini').enabled).toBe(countVendorProducts(synced, 'gemini').total);

    const pausedClaude = toggleAiServiceMcpPermission(synced, 'claude', false);
    expect(countVendorProducts(pausedClaude, 'claude').enabled).toBe(0);
    const reEnabledClaude = toggleAiServiceMcpPermission(pausedClaude, 'claude', true);
    expect(countVendorProducts(reEnabledClaude, 'claude').enabled).toBe(countVendorProducts(reEnabledClaude, 'claude').total);

    const bare = state.mcpConnectors.map((c) => ({ ...c, grantedAiServices: undefined, lastSyncedAt: null }));
    expect(syncMcpPermissionsForConnectedAi(enabledAi, bare).length).toBe(bare.length);
    expect(toggleAiServiceMcpPermission(bare, 'claude', true).some((c) => c.grantedAiServices?.includes('claude'))).toBe(true);
  });
});
