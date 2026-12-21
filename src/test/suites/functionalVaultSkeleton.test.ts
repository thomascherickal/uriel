import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { decryptVault, encryptVault } from '../../lib/crypto';
import { SKELETON_FILE_NAME } from '../../../vite-vault-skeleton';
import { handleVaultGet, handleVaultPut } from '../../../vite-vault-handlers';

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });

function freshCheckout() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uriel-newuser-'));
  dirs.push(dir);
  fs.copyFileSync(path.join(process.cwd(), 'store', SKELETON_FILE_NAME), path.join(dir, SKELETON_FILE_NAME));
  return { dir, vault: path.join(dir, 'vault.dsv') };
}

function get(dir: string, vault: string) {
  let body = '';
  const res = { statusCode: 0, end: (c?: string) => { body = c ?? ''; } } as unknown as ServerResponse;
  handleVaultGet(dir, vault, res);
  return { status: res.statusCode, json: JSON.parse(body) };
}

async function put(dir: string, vault: string, payload: unknown) {
  const req = new EventEmitter() as IncomingMessage;
  const res = { statusCode: 0, end: () => undefined } as unknown as ServerResponse;
  const done = handleVaultPut(dir, vault, req, res);
  req.emit('data', Buffer.from(JSON.stringify(payload), 'utf8'));
  req.emit('end');
  await done;
  return res.statusCode;
}

describe('Functional — new user vault lifecycle from the committed skeleton', () => {
  it('starts empty, saves a personal encrypted vault, and reloads it without touching the skeleton', async () => {
    const { dir, vault } = freshCheckout();
    const skeletonBefore = fs.readFileSync(path.join(dir, SKELETON_FILE_NAME), 'utf8');

    const first = get(dir, vault);
    expect(first.json).toMatchObject({ empty: true, createdDefault: true, envelope: null });
    expect(fs.existsSync(vault)).toBe(true);

    const state = createThomasDefaultState();
    state.profile.name = 'New User';
    const envelope = await encryptVault(state, 'NewUserPass!2026', state.profile.email);
    expect(await put(dir, vault, envelope)).toBe(200);

    const second = get(dir, vault);
    expect(second.json.empty).toBe(false);
    const restored = await decryptVault(second.json.envelope, 'NewUserPass!2026');
    expect(restored.profile.name).toBe('New User');
    await expect(decryptVault(second.json.envelope, 'wrong-password')).rejects.toBeInstanceOf(Error);

    expect(fs.readFileSync(path.join(dir, SKELETON_FILE_NAME), 'utf8')).toBe(skeletonBefore);
    expect(fs.readFileSync(vault, 'utf8')).not.toContain('New User');
  });

  it('keeps personal vaults out of git while tracking only the skeleton', () => {
    const rules = fs.readFileSync(path.join(process.cwd(), '.gitignore'), 'utf8').split(/\r?\n/);
    expect(rules).toContain('*.dsv');
    expect(rules).toContain(`!store/${SKELETON_FILE_NAME}`);
    expect(rules).not.toContain('!store/vault.dsv');
  });
});
