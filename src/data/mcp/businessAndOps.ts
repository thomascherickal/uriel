import { expandSeeds } from './seedHelper';

export const BUSINESS_OPS_MCP_SEEDS = [
  ...expandSeeds('Business & Ops', [
    ['salesforce', 'Salesforce CRM', 'mcp/salesforce', 'Query enterprise accounts, opportunity stages, and deal notes.'],
    ['hubspot', 'HubSpot CRM', 'mcp/hubspot', 'Manage contacts, launch pipelines, and newsletter sequences.'],
    ['pipedrive', 'Pipedrive', 'mcp/pipedrive', 'Track consulting leads, follow-ups, and weekly revenue targets.'],
    ['zoho-crm', 'Zoho Bigin / CRM', 'mcp/zoho-crm', 'Review deal pipelines, call logs, and client follow-ups.'],
    ['shopify', 'Shopify Store', 'mcp/shopify', 'Monitor digital book/app orders, bundles, and discount codes.'],
    ['quickbooks', 'QuickBooks Online', 'mcp/quickbooks', 'Inspect invoices, monthly cashflow, and tax expense categories.'],
    ['xero', 'Xero Accounting', 'mcp/xero', 'Reconcile SaaS revenue, contractor bills, and P&L summaries.'],
    ['gusto', 'Gusto Payroll', 'mcp/gusto', 'Review payroll schedules, tax filings, and contractor payouts.'],
    ['rippling', 'Rippling', 'mcp/rippling', 'Manage global EOR compliance, devices, and team onboarding.'],
    ['docusign', 'DocuSign', 'mcp/docusign', 'Track contract envelopes, publishing rights, and client signatures.'],
    ['pandadoc', 'PandaDoc', 'mcp/pandadoc', 'Draft proposals, consulting SOWs, and approval workflows.'],
  ]),
  ...expandSeeds('Workspace & Docs', [
    ['monday', 'Monday.com', 'mcp/monday', 'Sync project boards, editorial calendars, and status columns.'],
    ['clickup', 'ClickUp', 'mcp/clickup', 'Manage nested task spaces, time estimates, and sprint goals.'],
    ['trello', 'Trello', 'mcp/trello', 'Organize kanban lanes for weekly apps and article publishing.'],
    ['coda', 'Coda Docs', 'mcp/coda', 'Query programmable docs, structured tables, and launch trackers.'],
    ['basecamp', 'Basecamp', 'mcp/basecamp', 'Track client check-ins, message boards, and milestone hill charts.'],
    ['calendly', 'Calendly', 'mcp/calendly', 'Inspect booked podcast interviews and US recruiter screening calls.'],
  ]),
];
