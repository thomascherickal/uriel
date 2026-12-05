import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { decryptVault, encryptVault } from '../../lib/crypto';
import { mergeVaultStates } from '../../services/vaultMerge';
import { syncMcpPermissionsForConnectedAi } from '../../services/mcpPermissions';
import { buildAntigravityMcpBridgeJson } from '../../data/mcpCatalog';
import { parseCommandInput } from '../../services/commandParser';
import { executeCommandAction } from '../../services/commandExecutor';
import { evaluateAllSlippage } from '../../services/slippage';
import { handleVaultGet, handleVaultPut } from '../../../vite-vault-handlers';

function createMockRes() {
  let body = '';
  const res = { statusCode: 200, end: (chunk?: string) => { body = chunk ?? ''; } } as unknown as ServerResponse;
  return { res, getJson: () => JSON.parse(body) };
}

describe('Integration Tests — Cross-Module Pipelines', () => {
  it('roundtrips Encrypt -> Vault Handler PUT/GET -> Decrypt -> Monotonic Vault Merge', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsv-int-'));
    const vaultFile = path.join(tmpDir, 'vault.dsv');
    try {
      const deviceA = createThomasDefaultState();
      deviceA.projects[0].milestones[0].done = true;
      const env = await encryptVault(deviceA, 'IntegrationPass!2026', deviceA.profile.email);

      const req = new EventEmitter() as IncomingMessage;
      const putOut = createMockRes();
      const putPromise = handleVaultPut(tmpDir, vaultFile, req, putOut.res);
      req.emit('data', Buffer.from(JSON.stringify(env), 'utf8'));
      req.emit('end');
      await putPromise;
      expect(putOut.res.statusCode).toBe(200);

      const getOut = createMockRes();
      handleVaultGet(tmpDir, vaultFile, getOut.res);
      const restored = await decryptVault(getOut.getJson().envelope, 'IntegrationPass!2026');

      const deviceB = createThomasDefaultState();
      deviceB.habits[0].currentValue = 500;
      const merged = mergeVaultStates(restored, deviceB);
      expect(merged.projects[0].milestones[0].done).toBe(true);
      expect(merged.habits[0].currentValue).toBe(500);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('flows Connected AI Providers -> MCP Permissions -> Exported MCP Bridge JSON', () => {
    const state = createThomasDefaultState();
    const enabledAi = state.aiProviders.map((p) =>
      p.id === 'claude' || p.id === 'gemini' ? { ...p, isDefault: true, permissionGranted: true } : p
    );
    const synced = syncMcpPermissionsForConnectedAi(enabledAi, state.mcpConnectors);
    const bridge = JSON.parse(buildAntigravityMcpBridgeJson(synced));
    const activeIds = bridge.activeServers.map((s: { id: string }) => s.id);
    expect(activeIds).toContain('claude-code');
    expect(activeIds).toContain('gemini-api');
    expect(activeIds).toContain('bigquery');
  });

  it('flows Command Palette Parse -> Execute -> Slippage Evaluation', () => {
    const state = createThomasDefaultState();
    const action = parseCommandInput('add milestone Ship Integration Suite due 2026-12-10');
    expect(action.type).toBe('add-milestone');
    const res = executeCommandAction(state, action);
    const slippage = evaluateAllSlippage(res.nextState.projects, new Date(2026, 11, 2, 12, 0));
    expect(res.nextState.projects[0].milestones.some((m) => m.title === 'Ship Integration Suite')).toBe(true);
    expect(slippage.length).toBe(res.nextState.projects.length);
  });
});
