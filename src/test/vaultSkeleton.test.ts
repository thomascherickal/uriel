import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { ServerResponse } from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { SKELETON_FILE_NAME, VAULT_SKELETON, isSkeletonVault, seedVaultFromSkeleton } from '../../vite-vault-skeleton';
import { handleVaultGet } from '../../vite-vault-handlers';

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });
function tmpStore() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uriel-skel-'));
  dirs.push(dir);
  return { dir, vault: path.join(dir, 'vault.dsv') };
}
function get(dir: string, vault: string) {
  let body = '';
  const res = { statusCode: 0, end: (c?: string) => { body = c ?? ''; } } as unknown as ServerResponse;
  handleVaultGet(dir, vault, res);
  return JSON.parse(body) as { empty: boolean; envelope: unknown };
}

describe('Vault skeleton for new users', () => {
  it('the committed skeleton is data-free and recognized as a skeleton', () => {
    const committed = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'store', SKELETON_FILE_NAME), 'utf8'));
    expect(committed).toEqual(VAULT_SKELETON);
    expect(JSON.stringify(committed)).not.toMatch(/ciphertext|salt|iv/);
    expect(isSkeletonVault(committed)).toBe(true);
    expect(isSkeletonVault(null)).toBe(false);
    expect(isSkeletonVault('x')).toBe(false);
    expect(isSkeletonVault({ format: 'DSV-VAULT-V1', ciphertext: 'abc' })).toBe(false);
  });

  it('seeds vault.dsv from the store skeleton, or the built-in one, only when missing', () => {
    const a = tmpStore();
    fs.writeFileSync(path.join(a.dir, SKELETON_FILE_NAME), '{"format":"DSV-VAULT-V1","skeleton":true,"custom":1}');
    expect(seedVaultFromSkeleton(a.dir, a.vault)).toBe(true);
    expect(fs.readFileSync(a.vault, 'utf8')).toContain('"custom":1');
    expect(seedVaultFromSkeleton(a.dir, a.vault)).toBe(false);
    const b = tmpStore();
    expect(seedVaultFromSkeleton(b.dir, b.vault)).toBe(true);
    expect(JSON.parse(fs.readFileSync(b.vault, 'utf8'))).toEqual(VAULT_SKELETON);
  });

  it('serves a skeleton vault as empty so new users get a fresh 6-Phase Setup', () => {
    const { dir, vault } = tmpStore();
    expect(get(dir, vault)).toMatchObject({ empty: true, envelope: null });
    fs.writeFileSync(vault, '');
    expect(get(dir, vault)).toMatchObject({ empty: true, envelope: null });
    fs.writeFileSync(vault, JSON.stringify({ format: 'DSV-VAULT-V1', ciphertext: 'c' }));
    expect(get(dir, vault)).toMatchObject({ empty: false, envelope: { ciphertext: 'c' } });
  });

  it('keeps personalized vaults out of Git and only tracks the skeleton', () => {
    const ignore = fs.readFileSync(path.join(process.cwd(), '.gitignore'), 'utf8');
    expect(ignore).toMatch(/^\*\.dsv$/m);
    expect(ignore).toMatch(/^!store\/vault\.skeleton\.dsv$/m);
    expect(ignore).not.toMatch(/^!store\/vault\.dsv$/m);
  });
});
