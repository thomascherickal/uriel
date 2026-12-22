import { describe, it, expect, vi, afterEach } from 'vitest';
import { callTool, listTools } from '../../services/connectors/mcpClient';
import { parseRpcBody } from '../../services/connectors/mcpWire';

const http = (body: unknown, status = 200, headers: Record<string, string> = {}) => ({
  status, headers: new Headers({ 'content-type': 'application/json', ...headers }),
  text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
});
const tools = { result: { tools: [{ name: 'search', description: 'Find' }, { name: 'ping' }] } };
const url = 'https://a.dev/mcp';

describe('MCP client', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reads JSON and event-stream replies', () => {
    expect(parseRpcBody('event: message\ndata: {"method":"note"}\n\ndata: {"result":{"a":1}}\n\n', 'text/event-stream')).toEqual({ result: { a: 1 }, error: undefined });
    expect(parseRpcBody('', 'application/json')).toEqual({});
  });

  it('speaks the current protocol with its headers', async () => {
    const fetcher = vi.fn().mockResolvedValue(http(tools));
    vi.stubGlobal('fetch', fetcher);
    expect(await listTools(url, 'key')).toEqual([{ name: 'search', description: 'Find' }, { name: 'ping', description: '' }]);
    const sent = fetcher.mock.calls[0][1];
    expect(sent.headers).toMatchObject({ authorization: 'Bearer key', 'mcp-method': 'tools/list' });
    expect(sent.body).toContain('"io.modelcontextprotocol/protocolVersion":"2026-07-28"');
  });

  it('runs a tool and surfaces tool and server errors', async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(http({ result: { content: [{ type: 'text', text: 'hi' }, { type: 'image' }] } }))
      .mockResolvedValueOnce(http({ result: { ok: true } }))
      .mockResolvedValueOnce(http({ result: { isError: true, content: [{ type: 'text', text: 'broke' }] } }))
      .mockResolvedValueOnce(http({ error: { code: -32022, message: 'bad version' } }, 400))
      .mockResolvedValueOnce(http('', 500))
      .mockResolvedValueOnce({ status: 200, headers: new Headers(), text: async () => JSON.stringify(tools) });
    vi.stubGlobal('fetch', fetcher);
    expect(await callTool(url, '', 'search', '{"q":1}')).toBe('hi\n[image]');
    expect(fetcher.mock.calls[0][1].headers['mcp-name']).toBe('search');
    expect(await callTool(url, '', 'ping', ' ')).toBe('{"ok":true}');
    await expect(callTool(url, '', 'ping', '{}')).rejects.toThrow('broke');
    await expect(listTools(url, '')).rejects.toThrow('bad version');
    await expect(listTools(url, '')).rejects.toThrow('HTTP 500');
    expect(await listTools(url, '')).toHaveLength(2);
    fetcher.mockResolvedValueOnce(http({ result: {} }));
    expect(await listTools(url, '')).toEqual([]);
  });

  it('falls back to the handshake for older servers', async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(http('', 400))
      .mockResolvedValueOnce(http({ result: {} }, 200, { 'mcp-session-id': 's1' }))
      .mockResolvedValueOnce(http('', 202))
      .mockResolvedValueOnce(http(tools))
      .mockRejectedValueOnce(new TypeError('CORS'))
      .mockResolvedValueOnce(http({ result: {} }))
      .mockResolvedValueOnce(http('', 202))
      .mockResolvedValueOnce(http(tools));
    vi.stubGlobal('fetch', fetcher);
    expect(await listTools(url, '')).toHaveLength(2);
    expect(fetcher.mock.calls[3][1].headers['mcp-session-id']).toBe('s1');
    expect(await listTools(url, '')).toHaveLength(2);
    expect(fetcher.mock.calls[7][1].headers['mcp-session-id']).toBeUndefined();
  });
});
