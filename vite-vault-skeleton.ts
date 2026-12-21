import fs from 'node:fs';
import path from 'node:path';

// store/vault.skeleton.dsv is the only vault file kept in Git. It holds no user data:
// it tells the app to start a fresh 6-Phase Setup. A personalized store/vault.dsv is
// created from it on first run and is git-ignored, because it is plain JSON (ADR-0006).
export const SKELETON_FILE_NAME = 'vault.skeleton.dsv';

export const VAULT_SKELETON = {
  format: 'URIEL-VAULT-V2',
  version: 1,
  skeleton: true,
  note: 'Fresh-start skeleton for new users. Your personalized vault is saved to store/vault.dsv, which is never committed.',
} as const;

export function isSkeletonVault(parsed: unknown): boolean {
  return Boolean(parsed && typeof parsed === 'object' && (parsed as { skeleton?: unknown }).skeleton === true);
}

/** Creates store/vault.dsv from the skeleton (or empty) when missing. Returns true if it created it. */
export function seedVaultFromSkeleton(storeDir: string, vaultFile: string): boolean {
  fs.mkdirSync(storeDir, { recursive: true });
  if (fs.existsSync(vaultFile)) return false;
  const skeletonFile = path.join(storeDir, SKELETON_FILE_NAME);
  const seed = fs.existsSync(skeletonFile) ? fs.readFileSync(skeletonFile, 'utf8') : `${JSON.stringify(VAULT_SKELETON, null, 2)}\n`;
  fs.writeFileSync(vaultFile, seed, 'utf8');
  return true;
}
