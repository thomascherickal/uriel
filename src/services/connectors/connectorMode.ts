import type { McpConnector } from '../../types';

export type ConnectorMode = 'github' | 'mcp' | 'manual';

/** Only GitHub and connectors given a web address talk to a server; the rest hold what you type. */
export function connectorMode(connector: McpConnector): ConnectorMode {
  if (connector.id === 'github') return 'github';
  return /^https?:\/\//i.test(connector.endpointUrl.trim()) ? 'mcp' : 'manual';
}

export const MODE_NOTES: Record<ConnectorMode, string> = {
  github: 'Live: reads issues from GitHub when you press Fetch.',
  mcp: 'Live: talks to the MCP server at this address when you press the button.',
  manual: 'Manual: these are records you type. Nothing is sent or fetched. Enter an http(s) MCP server address to make it live.',
};
