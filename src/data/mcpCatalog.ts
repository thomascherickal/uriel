import type { McpConnector } from '../types';

const NOW = '2026-12-01T15:15:00+05:30';

interface ToolSeed {
  id: string;
  name: string;
  category: McpConnector['category'];
  description: string;
  mcpServerId: string;
  connected?: boolean;
  sampleRecords?: { title: string; status: string; payload: string }[];
}

const SEEDS: ToolSeed[] = [
  // Workspace & Docs (8)
  {
    id: 'gmail',
    name: 'Gmail',
    category: 'Workspace & Docs',
    description: 'Read important inbox threads, triage daily digests, create drafts, and manage labels.',
    mcpServerId: 'antigravity/gmail',
    connected: true,
    sampleRecords: [
      { title: 'Amazon.in — Kindle eBook Store Update', status: 'Urgent / Book', payload: 'Review KDP/Kindle store terms before Dec 31 launch.' },
      { title: 'GitHub — OSV-Scanner Workflow Alert', status: 'High / Engineering', payload: 'Inspect security workflow run on active repo.' },
      { title: 'HackerNoon — Story Getting Reactions', status: 'Publishing', payload: 'Engage with comments & cross-post for weekly article traction.' },
    ],
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'Workspace & Docs',
    description: 'Databases, book chapter trackers, content calendars, and personal wiki CRUD.',
    mcpServerId: 'mcp/notion',
    connected: true,
    sampleRecords: [
      { title: 'Book Manuscript — 100 Pages Drafted', status: 'Editing Pending', payload: '30-day sprint: structural edit -> copyedit -> KDP proof -> ARC team.' },
      { title: 'Weekly Publishing Queue (2 Apps + 2 Articles)', status: 'Active', payload: 'Track ideation, shipping, and distribution links.' },
    ],
  },
  {
    id: 'gdrive',
    name: 'Google Drive',
    category: 'Workspace & Docs',
    description: 'Search, upload, organize, and sync manuscript backups and project assets.',
    mcpServerId: 'antigravity/gdrive',
    connected: true,
    sampleRecords: [
      { title: 'Book_Manuscript_100p_v1.docx', status: 'Synced', payload: 'Backup folder /Publishing/2026-Book' },
    ],
  },
  {
    id: 'gdocs',
    name: 'Google Docs',
    category: 'Workspace & Docs',
    description: 'Draft chapters, edit articles, and apply structured editorial comments.',
    mcpServerId: 'antigravity/gdocs',
  },
  {
    id: 'gsheets',
    name: 'Google Sheets',
    category: 'Workspace & Docs',
    description: 'Track word counts, ARC reviewers, weekly habit adherence, and US remote applications.',
    mcpServerId: 'antigravity/gsheets',
    connected: true,
    sampleRecords: [
      { title: 'US Remote Rust Companies Tracker', status: 'Active', payload: 'Cloudflare, AWS, Datadog, Fastly, Helius, Parity — EOR/Remote status.' },
    ],
  },
  {
    id: 'gslides',
    name: 'Google Slides',
    category: 'Workspace & Docs',
    description: 'Generate launch decks, architecture walkthroughs, and portfolio presentations.',
    mcpServerId: 'antigravity/gslides',
    connected: true,
  },
  {
    id: 'gcalendar',
    name: 'Google Calendar',
    category: 'Workspace & Docs',
    description: 'Protect the 4:00 PM muscle-building block, 2h violin block, and deep-work sprints.',
    mcpServerId: 'antigravity/gcalendar',
    connected: true,
    sampleRecords: [
      { title: '4:00 PM — Muscle-Building Exercise App (LOCKED)', status: 'Daily Block', payload: 'Non-negotiable daily calendar block at 16:00.' },
      { title: 'Violin Focused Practice (2 Hours)', status: 'Daily Block', payload: 'Scales, intonation, repertoire deep focus.' },
    ],
  },
  {
    id: 'obsidian',
    name: 'Obsidian Vault',
    category: 'Workspace & Docs',
    description: 'Local-first Markdown knowledge graph, Rust study notes, and book research.',
    mcpServerId: 'mcp/obsidian',
  },

  // Engineering & DevOps (8)
  {
    id: 'github',
    name: 'GitHub',
    category: 'Engineering & DevOps',
    description: 'Manage repos, PRs, issues, CI workflows, and private Digital Supervisor backups.',
    mcpServerId: 'mcp/github',
    connected: true,
    sampleRecords: [
      { title: 'sentinel-rag (Python)', status: 'Due Dec 15', payload: 'Hybrid BM25+Vector retrieval, Input/Output Sentinel guardrails, RAGAS CI gates.' },
      { title: 'digital-supervisor (Private PWA)', status: 'Active', payload: 'Encrypted PWA with 6-phase setup & 32 MCP tools.' },
    ],
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Engineering & DevOps',
    description: 'Sprint cycles, milestone triage, and engineering issue CRUD.',
    mcpServerId: 'mcp/linear',
  },
  {
    id: 'jira',
    name: 'Jira (Atlassian)',
    category: 'Engineering & DevOps',
    description: 'Enterprise issue tracking, epics, and sprint velocity queries.',
    mcpServerId: 'mcp/atlassian-jira',
  },
  {
    id: 'confluence',
    name: 'Confluence',
    category: 'Engineering & DevOps',
    description: 'Technical RFCs, architecture decision records, and team runbooks.',
    mcpServerId: 'mcp/atlassian-confluence',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Engineering & DevOps',
    description: 'Deploy weekly apps, inspect preview URLs, and monitor edge logs.',
    mcpServerId: 'mcp/vercel',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'Engineering & DevOps',
    description: 'Workers, Pages, R2 storage, and Rust-to-Wasm edge deployments.',
    mcpServerId: 'mcp/cloudflare',
  },
  {
    id: 'sentry',
    name: 'Sentry',
    category: 'Engineering & DevOps',
    description: 'Track runtime errors and performance regressions across shipped weekly apps.',
    mcpServerId: 'mcp/sentry',
  },
  {
    id: 'playwright',
    name: 'Playwright / Browser',
    category: 'Engineering & DevOps',
    description: 'Automated browser checks, E2E verification, and live web research.',
    mcpServerId: 'mcp/playwright',
  },

  // Data & Cloud (5)
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'Data & Cloud',
    description: 'Postgres tables, pgvector indexes for Sentinel-RAG, Auth, and Edge Functions.',
    mcpServerId: 'mcp/supabase',
  },
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'Data & Cloud',
    description: 'Firestore collections, App Hosting, Auth, and Remote Config CRUD.',
    mcpServerId: 'antigravity/firebase',
  },
  {
    id: 'postgres',
    name: 'PostgreSQL / pgvector',
    category: 'Data & Cloud',
    description: 'Direct SQL schema inspection, vector index checks, and query benchmarks.',
    mcpServerId: 'mcp/postgres',
  },
  {
    id: 'datadog',
    name: 'Datadog',
    category: 'Data & Cloud',
    description: 'Latency percentiles (p95/p99), OpenTelemetry traces, and system metrics.',
    mcpServerId: 'mcp/datadog',
  },
  {
    id: 'brave-search',
    name: 'Brave / Web Search',
    category: 'Data & Cloud',
    description: 'Pull live market research, book launch tactics, and Rust job openings.',
    mcpServerId: 'mcp/brave-search',
    connected: true,
  },

  // Communication (3)
  {
    id: 'slack',
    name: 'Slack',
    category: 'Communication',
    description: 'Monitor priority channels, summarize threads, and post daily standups.',
    mcpServerId: 'mcp/slack',
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'Communication',
    description: 'Rust communities, indie hacker launch rooms, and ARC reader groups.',
    mcpServerId: 'mcp/discord',
  },
  {
    id: 'linkedin-buffer',
    name: 'LinkedIn / Social Queue',
    category: 'Communication',
    description: 'Schedule book marketing teasers, weekly article blasts, and app demos.',
    mcpServerId: 'mcp/social-queue',
  },

  // Design & Media (3)
  {
    id: 'canva',
    name: 'Canva',
    category: 'Design & Media',
    description: 'Create 3D book mockups, launch graphics, and social carousels.',
    mcpServerId: 'antigravity/canva',
    connected: true,
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'Design & Media',
    description: 'UI wireframes, design tokens, and asset exports for weekly apps.',
    mcpServerId: 'mcp/figma',
  },
  {
    id: 'youtube',
    name: 'YouTube / Audio Studio',
    category: 'Design & Media',
    description: 'Book trailer uploads, app walkthroughs, and violin practice recordings.',
    mcpServerId: 'mcp/youtube',
  },

  // Business & Ops (5)
  {
    id: 'paypal',
    name: 'PayPal Commerce',
    category: 'Business & Ops',
    description: 'Manage paid Digital Supervisor subscriptions, invoices, and license payouts.',
    mcpServerId: 'mcp/paypal',
    connected: true,
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Business & Ops',
    description: 'Alternative billing, MRR tracking, and app monetization analytics.',
    mcpServerId: 'mcp/stripe',
  },
  {
    id: 'todoist',
    name: 'Todoist',
    category: 'Business & Ops',
    description: 'Quick mobile task capture synced with daily milestones.',
    mcpServerId: 'mcp/todoist',
  },
  {
    id: 'asana',
    name: 'Asana / ClickUp',
    category: 'Business & Ops',
    description: 'Multi-project timelines, publishing checklists, and client deliverables.',
    mcpServerId: 'mcp/asana',
  },
  {
    id: 'airtable',
    name: 'Airtable / HubSpot',
    category: 'Business & Ops',
    description: 'ARC reader CRM, podcast pitch pipeline, and US recruiter outreach.',
    mcpServerId: 'mcp/airtable',
  },
];

export function createDefaultMcpConnectors(): McpConnector[] {
  return SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    category: seed.category,
    description: seed.description,
    mcpServerId: seed.mcpServerId,
    connected: Boolean(seed.connected),
    permissionGranted: Boolean(seed.connected),
    crudPermissions: {
      create: true,
      read: true,
      update: true,
      delete: false,
    },
    endpointUrl: `mcp://${seed.mcpServerId}`,
    apiKey: '',
    lastSyncedAt: seed.connected ? NOW : null,
    records: (seed.sampleRecords ?? []).map((r, idx) => ({
      id: `${seed.id}-rec-${idx + 1}`,
      title: r.title,
      status: r.status,
      updatedAt: NOW,
      payload: r.payload,
    })),
  }));
}

export function buildAntigravityMcpBridgeJson(connectors: McpConnector[]): string {
  const active = connectors.filter((c) => c.connected && c.permissionGranted);
  const manifest = {
    generatedAt: new Date().toISOString(),
    managedBy: 'Digital Supervisor PWA',
    antigravityCrudBridge: true,
    activeServers: active.map((c) => ({
      id: c.id,
      name: c.name,
      mcpServerId: c.mcpServerId,
      endpoint: c.endpointUrl,
      crud: c.crudPermissions,
      recordCount: c.records.length,
    })),
  };
  return JSON.stringify(manifest, null, 2);
}
