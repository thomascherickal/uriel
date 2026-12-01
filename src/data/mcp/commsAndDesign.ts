import { expandSeeds } from './seedHelper';

export const COMMS_DESIGN_MCP_SEEDS = [
  ...expandSeeds('Communication', [
    ['ms-teams', 'Microsoft Teams', 'mcp/ms-teams', 'Summarize team channels, action items, and meeting recaps.'],
    ['zoom', 'Zoom Workplace', 'mcp/zoom', 'Fetch meeting transcripts, action summaries, and recording links.'],
    ['telegram', 'Telegram Bot', 'mcp/telegram', 'Deliver private daily check-in digests and quick mobile captures.'],
    ['whatsapp-biz', 'WhatsApp Business', 'mcp/whatsapp', 'Manage approved customer templates and priority message alerts.'],
    ['twilio', 'Twilio Messaging', 'mcp/twilio', 'Send SMS deadline alerts and inspect delivery logs.'],
    ['resend', 'Resend Email', 'mcp/resend', 'Send transactional newsletters, book ARC invites, and check delivery.'],
    ['sendgrid', 'SendGrid', 'mcp/sendgrid', 'Track newsletter open rates, bounce lists, and launch campaigns.'],
    ['postmark', 'Postmark', 'mcp/postmark', 'Monitor transactional email streams and template versions.'],
    ['intercom', 'Intercom', 'mcp/intercom', 'Triage user support conversations and tag feature requests.'],
    ['zendesk', 'Zendesk', 'mcp/zendesk', 'Review support tickets, SLA timers, and macro replies.'],
  ]),
  ...expandSeeds('Design & Media', [
    ['framer', 'Framer Sites', 'mcp/framer', 'Publish landing pages, book launch sites, and CMS collections.'],
    ['sketch', 'Sketch Cloud', 'mcp/sketch', 'Inspect design libraries, component specs, and artboard comments.'],
    ['adobe-cc', 'Adobe Creative Cloud', 'mcp/adobe-cc', 'Access cover artwork assets, fonts, and print-ready PDFs.'],
    ['loom', 'Loom Video', 'mcp/loom', 'Pull video walkthrough transcripts and embed links for app demos.'],
    ['miro', 'Miro Boards', 'mcp/miro', 'Read architecture diagrams, sticky notes, and sprint retros.'],
    ['excalidraw', 'Excalidraw', 'mcp/excalidraw', 'Sync hand-drawn system diagrams for technical articles and books.'],
    ['cloudinary', 'Cloudinary', 'mcp/cloudinary', 'Optimize book covers, responsive screenshots, and media CDN URLs.'],
  ]),
];
