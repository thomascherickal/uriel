import React, { useState } from 'react';
import type { McpConnector } from '../../types';
import { callTool, listTools, type McpTool } from '../../services/connectors/mcpClient';

export const McpServerPanel: React.FC<{ selected: McpConnector }> = ({ selected }) => {
  const [tools, setTools] = useState<McpTool[]>([]);
  const [name, setName] = useState('');
  const [args, setArgs] = useState('{}');
  const [output, setOutput] = useState('');
  const run = async (work: () => Promise<string>) => {
    setOutput('Contacting the server…');
    try {
      setOutput(await work());
    } catch (error) {
      // fetch throws TypeError when the address is unreachable or the browser blocks it.
      const hint = error instanceof TypeError ? '. The server must be running and allow requests from this app (CORS).' : '';
      setOutput(`${(error as Error).message}${hint}`);
    }
  };
  const list = () => run(async () => {
    const found = await listTools(selected.endpointUrl, selected.apiKey);
    setTools(found);
    setName(found[0]?.name ?? '');
    return `${found.length} tools found.`;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <button type="button" className="btn btn-sm" onClick={() => void list()}>List tools</button>
      {tools.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <select className="input" aria-label="MCP tool" value={name} onChange={(e) => setName(e.target.value)}>
            {tools.map((t) => <option key={t.name} value={t.name} title={t.description}>{t.name}</option>)}
          </select>
          <input className="input font-mono" style={{ flex: 1, minWidth: 160 }} value={args} onChange={(e) => setArgs(e.target.value)} aria-label="Tool arguments as JSON" />
          <button type="button" className="btn btn-primary btn-sm" onClick={() => void run(() => callTool(selected.endpointUrl, selected.apiKey, name, args))}>Run tool</button>
        </div>
      )}
      {output && <pre role="status" style={{ fontSize: '0.76rem', whiteSpace: 'pre-wrap', maxHeight: 180, overflow: 'auto', margin: 0 }}>{output}</pre>}
    </div>
  );
};
