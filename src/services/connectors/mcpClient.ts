import { postRpc, type RpcReply } from './mcpWire';

const VERSION = '2026-07-28';
const LEGACY_VERSION = '2025-06-18';
/** Error codes only a current server sends, so falling back would be wrong. */
const MODERN_ERRORS = new Set([-32020, -32021, -32022]);
const CLIENT = { name: 'uriel', version: '1.0.0' };

export interface McpTool { name: string; description: string }

function unwrap(reply: RpcReply): Record<string, unknown> {
  if (reply.error) throw new Error(`MCP server: ${reply.error.message}`);
  if (!reply.result) throw new Error(`MCP server returned HTTP ${reply.status} without a result`);
  return reply.result;
}

/** Older servers need a handshake and a session before any request. */
async function legacyRequest(url: string, auth: Record<string, string>, method: string, params: object): Promise<Record<string, unknown>> {
  const hello = await postRpc(url, auth, { id: 1, method: 'initialize', params: { protocolVersion: LEGACY_VERSION, capabilities: {}, clientInfo: CLIENT } });
  unwrap(hello);
  const headers = { ...auth, 'mcp-protocol-version': LEGACY_VERSION, ...(hello.session ? { 'mcp-session-id': hello.session } : {}) };
  await postRpc(url, headers, { method: 'notifications/initialized' });
  return unwrap(await postRpc(url, headers, { id: 2, method, params }));
}

function isOlderServer(reply: RpcReply): boolean {
  return [400, 404, 405].includes(reply.status) && !MODERN_ERRORS.has(Number(reply.error?.code));
}

async function request(url: string, token: string, method: string, params: { name?: string; arguments?: object }): Promise<Record<string, unknown>> {
  const auth: Record<string, string> = token.trim() ? { authorization: `Bearer ${token.trim()}` } : {};
  const meta = { 'io.modelcontextprotocol/protocolVersion': VERSION, 'io.modelcontextprotocol/clientCapabilities': {}, 'io.modelcontextprotocol/clientInfo': CLIENT };
  const headers = { ...auth, 'mcp-protocol-version': VERSION, 'mcp-method': method, ...(params.name ? { 'mcp-name': params.name } : {}) };
  let reply: RpcReply | null;
  try {
    reply = await postRpc(url, headers, { id: 1, method, params: { ...params, _meta: meta } });
  } catch {
    reply = null; // An older server's CORS rules can reject the new headers outright.
  }
  if (!reply || isOlderServer(reply)) return legacyRequest(url, auth, method, params);
  return unwrap(reply);
}

export async function listTools(url: string, token: string): Promise<McpTool[]> {
  const result = await request(url.trim(), token, 'tools/list', {});
  const tools = (result.tools ?? []) as { name: string; description?: string }[];
  return tools.map((t) => ({ name: t.name, description: t.description ?? '' }));
}

/** Runs one tool and returns its text output. */
export async function callTool(url: string, token: string, name: string, argsJson: string): Promise<string> {
  const args = JSON.parse(argsJson.trim() || '{}') as object;
  const result = await request(url.trim(), token, 'tools/call', { name, arguments: args });
  const content = (result.content ?? []) as { type: string; text?: string }[];
  const text = content.map((c) => c.text ?? `[${c.type}]`).join('\n') || JSON.stringify(result);
  if (result.isError) throw new Error(text);
  return text;
}
