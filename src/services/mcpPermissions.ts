import type { AiProviderConfig, AiProviderId, McpConnector } from '../types';

export function getConnectedAiServiceIds(providers: AiProviderConfig[]): AiProviderId[] {
  return providers
    .filter((p) => p.permissionGranted && (p.isDefault || Boolean(p.apiKey.trim())))
    .map((p) => p.id);
}

export function syncMcpPermissionsForConnectedAi(
  providers: AiProviderConfig[],
  connectors: McpConnector[],
  nowIso: string = new Date().toISOString(),
): McpConnector[] {
  const connectedAi = getConnectedAiServiceIds(providers);
  return connectors.map((connector) => {
    const isConnectedVendorProduct = Boolean(
      connector.aiVendor && connectedAi.includes(connector.aiVendor),
    );
    const shouldAuthorize = isConnectedVendorProduct || (connector.connected && connector.permissionGranted);
    const nextGranted = shouldAuthorize
      ? Array.from(new Set([...(connector.grantedAiServices ?? []), ...connectedAi]))
      : (connector.grantedAiServices ?? []).filter((id) => connectedAi.includes(id));

    if (!isConnectedVendorProduct) {
      return { ...connector, grantedAiServices: nextGranted };
    }
    return {
      ...connector,
      connected: true,
      permissionGranted: true,
      grantedAiServices: nextGranted,
      lastSyncedAt: connector.lastSyncedAt ?? nowIso,
    };
  });
}

export function toggleAiServiceMcpPermission(
  connectors: McpConnector[],
  aiId: AiProviderId,
  allow: boolean,
  nowIso: string = new Date().toISOString(),
): McpConnector[] {
  return connectors.map((connector) => {
    const existing = connector.grantedAiServices ?? [];
    const nextGranted = allow
      ? Array.from(new Set([...existing, aiId]))
      : existing.filter((id) => id !== aiId);
    const matchesVendor = connector.aiVendor === aiId;
    if (!matchesVendor) {
      return { ...connector, grantedAiServices: nextGranted };
    }
    return {
      ...connector,
      connected: allow,
      permissionGranted: allow,
      grantedAiServices: nextGranted,
      lastSyncedAt: allow ? connector.lastSyncedAt ?? nowIso : connector.lastSyncedAt,
    };
  });
}

export function countVendorProducts(connectors: McpConnector[], aiId: AiProviderId): { total: number; enabled: number } {
  const vendorItems = connectors.filter((c) => c.aiVendor === aiId);
  return {
    total: vendorItems.length,
    enabled: vendorItems.filter((c) => c.connected && c.permissionGranted).length,
  };
}
