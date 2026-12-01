import type { McpToolSeed } from './types';

export const ENGINEERING_MCP_SEEDS: McpToolSeed[] = [
  {
    id: 'github',
    name: 'GitHub',
    category: 'Engineering & DevOps',
    description: 'Manage repos, PRs, issues, CI workflows, and private Digital Supervisor backups.',
    mcpServerId: 'mcp/github',
    connected: true,
    sampleRecords: [
      { title: 'sentinel-rag (Python)', status: 'Due Dec 15', payload: 'Hybrid BM25+Vector retrieval, Sentinel guardrails, RAGAS CI gates.' },
      { title: 'digital-supervisor (Private PWA)', status: 'Active', payload: 'Encrypted PWA with 6-phase setup & 32 MCP tools.' },
    ],
  },
  { id: 'linear', name: 'Linear', category: 'Engineering & DevOps', description: 'Sprint cycles, milestone triage, and engineering issue CRUD.', mcpServerId: 'mcp/linear' },
  { id: 'jira', name: 'Jira (Atlassian)', category: 'Engineering & DevOps', description: 'Enterprise issue tracking, epics, and sprint velocity queries.', mcpServerId: 'mcp/atlassian-jira' },
  { id: 'confluence', name: 'Confluence', category: 'Engineering & DevOps', description: 'Technical RFCs, architecture decision records, and team runbooks.', mcpServerId: 'mcp/atlassian-confluence' },
  { id: 'vercel', name: 'Vercel', category: 'Engineering & DevOps', description: 'Deploy weekly apps, inspect preview URLs, and monitor edge logs.', mcpServerId: 'mcp/vercel' },
  { id: 'cloudflare', name: 'Cloudflare', category: 'Engineering & DevOps', description: 'Workers, Pages, R2 storage, and Rust-to-Wasm edge deployments.', mcpServerId: 'mcp/cloudflare' },
  { id: 'sentry', name: 'Sentry', category: 'Engineering & DevOps', description: 'Track runtime errors and performance regressions across shipped weekly apps.', mcpServerId: 'mcp/sentry' },
  { id: 'playwright', name: 'Playwright / Browser', category: 'Engineering & DevOps', description: 'Automated browser checks, E2E verification, and live web research.', mcpServerId: 'mcp/playwright' },
  { id: 'supabase', name: 'Supabase', category: 'Data & Cloud', description: 'Postgres tables, pgvector indexes for Sentinel-RAG, Auth, and Edge Functions.', mcpServerId: 'mcp/supabase' },
  { id: 'firebase', name: 'Firebase', category: 'Data & Cloud', description: 'Firestore collections, App Hosting, Auth, and Remote Config CRUD.', mcpServerId: 'antigravity/firebase', aiVendor: 'gemini', connected: true },
  { id: 'postgres', name: 'PostgreSQL / pgvector', category: 'Data & Cloud', description: 'Direct SQL schema inspection, vector index checks, and query benchmarks.', mcpServerId: 'mcp/postgres' },
  { id: 'datadog', name: 'Datadog', category: 'Data & Cloud', description: 'Latency percentiles (p95/p99), OpenTelemetry traces, and system metrics.', mcpServerId: 'mcp/datadog' },
  { id: 'brave-search', name: 'Brave / Web Search', category: 'Data & Cloud', description: 'Pull live market research, book launch tactics, and Rust job openings.', mcpServerId: 'mcp/brave-search', connected: true },
];
