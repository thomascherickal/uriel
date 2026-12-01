import type { McpToolSeed } from './types';

export const CLOUD_BIZ_MCP_SEEDS: McpToolSeed[] = [
  { id: 'slack', name: 'Slack', category: 'Communication', description: 'Monitor priority channels, summarize threads, and post daily standups.', mcpServerId: 'mcp/slack' },
  { id: 'discord', name: 'Discord', category: 'Communication', description: 'Rust communities, indie hacker launch rooms, and ARC reader groups.', mcpServerId: 'mcp/discord' },
  { id: 'linkedin-buffer', name: 'LinkedIn / Social Queue', category: 'Communication', description: 'Schedule book marketing teasers, weekly article blasts, and app demos.', mcpServerId: 'mcp/social-queue' },
  { id: 'canva', name: 'Canva', category: 'Design & Media', description: 'Create 3D book mockups, launch graphics, and social carousels.', mcpServerId: 'antigravity/canva', connected: true },
  { id: 'figma', name: 'Figma', category: 'Design & Media', description: 'UI wireframes, design tokens, and asset exports for weekly apps.', mcpServerId: 'mcp/figma' },
  { id: 'youtube', name: 'YouTube / Audio Studio', category: 'Design & Media', description: 'Book trailer uploads, app walkthroughs, and violin practice recordings.', mcpServerId: 'mcp/youtube', aiVendor: 'gemini', connected: true },
  { id: 'paypal', name: 'PayPal Commerce', category: 'Business & Ops', description: 'Manage paid Digital Supervisor subscriptions, invoices, and license payouts.', mcpServerId: 'mcp/paypal', connected: true },
  { id: 'stripe', name: 'Stripe', category: 'Business & Ops', description: 'Alternative billing, MRR tracking, and app monetization analytics.', mcpServerId: 'mcp/stripe' },
  { id: 'todoist', name: 'Todoist', category: 'Business & Ops', description: 'Quick mobile task capture synced with daily milestones.', mcpServerId: 'mcp/todoist' },
  { id: 'asana', name: 'Asana / ClickUp', category: 'Business & Ops', description: 'Multi-project timelines, publishing checklists, and client deliverables.', mcpServerId: 'mcp/asana' },
  { id: 'airtable', name: 'Airtable / HubSpot', category: 'Business & Ops', description: 'ARC reader CRM, podcast pitch pipeline, and US recruiter outreach.', mcpServerId: 'mcp/airtable' },
];
