/** Streamable HTTP: one JSON-RPC message per POST; the reply is JSON or a server-sent event stream. */
export interface RpcReply {
  status: number;
  session: string | null;
  result?: Record<string, unknown>;
  error?: { code: number; message: string };
}

export function parseRpcBody(text: string, contentType: string): Pick<RpcReply, 'result' | 'error'> {
  const chunks = contentType.includes('event-stream')
    ? text.split(/\r?\n\r?\n/).map((block) => block.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join('\n'))
    : [text];
  for (const chunk of chunks) {
    try {
      const message = JSON.parse(chunk) as Pick<RpcReply, 'result' | 'error'>;
      if (message.result || message.error) return { result: message.result, error: message.error };
    } catch { /* not the reply: keep looking */ }
  }
  return {};
}

export async function postRpc(url: string, headers: Record<string, string>, body: object): Promise<RpcReply> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', ...body }),
  });
  const parsed = parseRpcBody(await res.text(), res.headers.get('content-type') ?? '');
  return { status: res.status, session: res.headers.get('mcp-session-id'), ...parsed };
}
