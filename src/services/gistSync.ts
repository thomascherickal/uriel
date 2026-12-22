import type { VaultEnvelope } from '../types';
import { parseVaultEnvelope } from '../lib/vaultStore';
import { sealIfProtected } from '../lib/accounts/sealed';

const GIST_FILENAME = 'digital-supervisor-vault.dsv';

export interface GistPushResult {
  gistId: string;
  updatedAt: string;
}

export async function pushVaultToGist(
  envelope: VaultEnvelope,
  githubToken: string,
  existingGistId?: string
): Promise<GistPushResult> {
  const token = githubToken.trim();
  if (!token) throw new Error('GitHub Personal Access Token (gist scope) is required.');

  const outgoing = await sealIfProtected(envelope);
  const isUpdate = Boolean(existingGistId?.trim());
  const url = isUpdate
    ? `https://api.github.com/gists/${encodeURIComponent(existingGistId!.trim())}`
    : 'https://api.github.com/gists';

  const res = await fetch(url, {
    method: isUpdate ? 'PATCH' : 'POST',
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      description: 'Uriel vault (API keys and tokens removed)',
      public: false,
      files: {
        [GIST_FILENAME]: { content: JSON.stringify(outgoing, null, 2) },
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`GitHub Gist push failed with HTTP ${res.status}`);
  }
  const data = (await res.json()) as { id: string; updated_at?: string };
  return {
    gistId: data.id,
    updatedAt: data.updated_at ?? new Date().toISOString(),
  };
}

export async function pullVaultFromGist(
  githubToken: string,
  gistId: string
): Promise<VaultEnvelope> {
  const token = githubToken.trim();
  const id = gistId.trim();
  if (!token || !id) {
    throw new Error('Both GitHub Token and Gist ID are required to pull a vault.');
  }

  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`GitHub Gist pull failed with HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    files?: Record<string, { content?: string }>;
  };
  const fileContent = data.files?.[GIST_FILENAME]?.content;
  if (!fileContent) {
    throw new Error(`Gist does not contain ${GIST_FILENAME}.`);
  }
  return parseVaultEnvelope(fileContent);
}
