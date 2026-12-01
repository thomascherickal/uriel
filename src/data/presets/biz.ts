import { buildPreset, type RolePresetTemplate } from './types';

export const BIZ_PRESETS: RolePresetTemplate[] = [
  buildPreset({
    id: 'indie-hacker', category: 'Consulting & Freelance', label: 'Indie Hacker & Maker',
    tagline: 'Rapid product shipping, distribution, and MRR growth', roleTitle: 'Indie Hacker & Product Founder',
    project: ['Flagship SaaS v1 Launch', 'publishing', '2027-01-15', 'Ship daily, talk to 5 users/day.', [['Core PayPal/Stripe checkout', '2026-12-20'], ['Product Hunt & HN launch assets', '2027-01-10']]],
    quotas: [['Weekly Shipped Features / Apps', 2, 'ships'], ['Build-in-Public Posts', 5, 'posts']],
    habits: [['Customer Outreach', 'comms', 5, 'DMs'], ['Strength Training', 'fitness', 1, 'session', '16:00']],
    blocks: [['08:00', '12:00', 'Ship Product Code', 'Build', true], ['16:00', '17:00', 'Workout Block', 'Fitness', true]],
  }),
  buildPreset({
    id: 'ai-consultant', category: 'Consulting & Freelance', label: 'AI Consultant',
    tagline: 'AI readiness audits, ROI roadmaps, vendor evaluation & enterprise workshops', roleTitle: 'Independent AI Strategy & Systems Consultant',
    project: ['Client AI Transformation Roadmap & Pilot Delivery', 'engineering', '2027-01-15', 'Anchor recommendations in cost savings and governance.', [['Deliver executive AI readiness audit', '2026-12-16'], ['Present 90-day roadmap & PoC', '2027-01-10']]],
    quotas: [['Client Deliverables / Workshops', 2, 'sessions'], ['Proposals & Thought Leadership', 3, 'items']],
    habits: [['AI Benchmarks Research', 'mind', 40, 'mins'], ['Pipeline Follow-Ups', 'comms', 3, 'touches']],
    blocks: [['08:30', '11:30', 'Client Architecture & PoC', 'Billable', true], ['13:00', '15:00', 'Executive Workshops', 'Clients']],
  }),
  buildPreset({
    id: 'generative-ai-consultant', category: 'Consulting & Freelance', label: 'Generative AI Consultant',
    tagline: 'Production RAG, agentic workflows, prompt/eval engineering & guardrail audits', roleTitle: 'Generative AI & Agentic Systems Consultant',
    project: ['Enterprise RAG + Multi-Agent Production Deployment', 'engineering', '2026-12-28', 'RAGAS >= 0.85 · Guardrails & MCP governance.', [['Ship golden eval harness & CI', '2026-12-14'], ['Deploy guarded multi-agent workflow', '2026-12-28']]],
    quotas: [['Eval Suites / Agent Prototypes', 2, 'builds'], ['GenAI Advisory Calls', 3, 'calls']],
    habits: [['Model / MCP Tool Evaluation', 'craft', 45, 'mins'], ['Token-Cost & Latency Audit', 'comms', 1, 'audit']],
    blocks: [['08:30', '12:00', 'RAG, Agents & Guardrails', 'GenAI Build', true], ['13:30', '15:30', 'Eval Runs & Optimization', 'Quality']],
  }),
  buildPreset({
    id: 'freelancer', category: 'Consulting & Freelance', label: 'Freelancer',
    tagline: 'Billable client sprints, invoicing, lead generation & scope protection', roleTitle: 'Independent Freelancer & Solo Business Owner',
    project: ['Active Client Milestones & Retainer Renewal', 'custom', '2026-12-30', 'Protect 70% billable delivery & 30% pipeline.', [['Deliver Milestone #2 & get sign-off', '2026-12-15'], ['Send invoices & propose Q1 retainer', '2026-12-28']]],
    quotas: [['Billable Deep-Work Hours', 28, 'hrs'], ['Warm Lead Outreach', 5, 'pitches']],
    habits: [['Time-Log & Invoice Hygiene', 'comms', 1, 'log'], ['Daily Exercise Break', 'fitness', 40, 'mins', '16:30']],
    blocks: [['08:30', '12:30', 'Billable Client Delivery Sprint', 'Billable', true], ['15:30', '16:30', 'Lead Gen & Invoicing', 'Pipeline']],
  }),
  buildPreset({
    id: 'consultant', category: 'Consulting & Freelance', label: 'Consultant',
    tagline: 'Executive problem-solving, slide/memo synthesis & client steering', roleTitle: 'Management & Strategy Consultant',
    project: ['Client Steering Committee Deliverable', 'custom', '2027-01-12', 'Lead with Pyramid Principle memos & crisp metrics.', [['Complete interviews & quant model', '2026-12-16'], ['Finalize SteerCo deck & tracker', '2027-01-08']]],
    quotas: [['Client Workstream Check-Ins', 4, 'meetings'], ['Executive Memos / Decks', 3, 'deliverables']],
    habits: [['Client Inbox Sweep', 'comms', 2, 'sweeps'], ['Protected Workout', 'fitness', 40, 'mins', '07:00']],
    blocks: [['08:30', '11:30', 'Analysis & Memo Synthesis', 'Deliverable', true], ['15:30', '17:30', 'Deck Polish & Partner Review', 'Quality']],
  }),
];
