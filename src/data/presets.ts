import type {
  AiProviderConfig,
  AnchorProject,
  DailyHabit,
  GmailDigestItem,
  PresetId,
  SupervisorState,
  TimeBlock,
  WeeklyQuota,
} from '../types';
import { createDefaultMcpConnectors } from './mcpCatalog';
import { createDefaultDailySchedule } from '../services/scheduler';

export function createDefaultAiProviders(): AiProviderConfig[] {
  return [
    {
      id: 'claude',
      name: 'Claude',
      vendor: 'Anthropic',
      defaultModel: 'claude-sonnet-4-20250514',
      endpointUrl: 'https://api.anthropic.com/v1/messages',
      apiKey: '',
      permissionGranted: true,
      isDefault: true,
      browserDirectSupported: true,
      lastTestedAt: null,
      customSystemDirective:
        'Act as an exacting, high-signal Digital Supervisor. Prioritize hard deadlines (Dec 15 Sentinel-RAG, Dec 31 Book), protect the 4:00 PM exercise block and 2h violin practice, and give 3 concrete next actions.',
    },
    {
      id: 'chatgpt',
      name: 'ChatGPT',
      vendor: 'OpenAI',
      defaultModel: 'gpt-4.1',
      endpointUrl: 'https://api.openai.com/v1/chat/completions',
      apiKey: '',
      permissionGranted: true,
      isDefault: false,
      browserDirectSupported: true,
      lastTestedAt: null,
      customSystemDirective:
        'Assist with rapid weekly app specs, book marketing copy, and weekly article outlines.',
    },
    {
      id: 'gemini',
      name: 'Gemini',
      vendor: 'Google DeepMind',
      defaultModel: 'gemini-2.5-pro',
      endpointUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
      apiKey: '',
      permissionGranted: true,
      isDefault: true,
      browserDirectSupported: true,
      lastTestedAt: null,
      customSystemDirective:
        'Synthesize long-context manuscript edits, Gmail digests, and Sentinel-RAG evaluation reports.',
    },
    {
      id: 'grok',
      name: 'Grok',
      vendor: 'xAI',
      defaultModel: 'grok-3',
      endpointUrl: 'https://api.x.ai/v1/chat/completions',
      apiKey: '',
      permissionGranted: true,
      isDefault: false,
      browserDirectSupported: true,
      lastTestedAt: null,
      customSystemDirective:
        'Surface real-time X/tech trends for weekly articles, book launch hooks, and US Rust hiring signals.',
    },
    {
      id: 'perplexity',
      name: 'Perplexity',
      vendor: 'Perplexity AI',
      defaultModel: 'sonar-pro',
      endpointUrl: 'https://api.perplexity.ai/chat/completions',
      apiKey: '',
      permissionGranted: false,
      isDefault: false,
      browserDirectSupported: true,
      lastTestedAt: null,
      customSystemDirective: 'Deep web citations for technical articles and market research.',
    },
    {
      id: 'mistral',
      name: 'Mistral',
      vendor: 'Mistral AI',
      defaultModel: 'mistral-large-latest',
      endpointUrl: 'https://api.mistral.ai/v1/chat/completions',
      apiKey: '',
      permissionGranted: false,
      isDefault: false,
      browserDirectSupported: true,
      lastTestedAt: null,
      customSystemDirective: 'Fast code review and European/global remote systems research.',
    },
    {
      id: 'ollama',
      name: 'Ollama (Local)',
      vendor: 'Local LLM',
      defaultModel: 'llama3.3:latest',
      endpointUrl: 'http://localhost:11434/api/chat',
      apiKey: '',
      permissionGranted: false,
      isDefault: false,
      browserDirectSupported: true,
      lastTestedAt: null,
      customSystemDirective: 'Zero-cloud private reasoning on local hardware.',
    },
  ];
}

// Live Gmail digest snapshot pulled from thomascherickal@gmail.com on 2026-12-01
export const THOMAS_LIVE_GMAIL_DIGEST: GmailDigestItem[] = [
  {
    id: '1a2310f34d596234',
    from: 'Amazon.in <store-news@amazon.in>',
    subject: 'An update on the Kindle eBook store',
    date: '2026-12-01 15:33 IST',
    priority: 'urgent',
    pillarTag: 'Book Launch',
    actionRequired: 'Check Kindle eBook store policy/distribution updates before Dec 31 release.',
    handled: false,
  },
  {
    id: '1a22e7480317e53a',
    from: 'GitHub <noreply@github.com>',
    subject: '[GitHub] The "OSV-Scanner" workflow run alert',
    date: '2026-12-01 03:25 IST',
    priority: 'urgent',
    pillarTag: 'Engineering / Sentinel-RAG',
    actionRequired: 'Inspect OSV-Scanner security workflow findings and patch vulnerable dependencies.',
    handled: false,
  },
  {
    id: '1a22dd9b8b4123a8',
    from: 'HackerNoon <accounts@hackernoon.com>',
    subject: 'Your Story is Getting a Lot of Reactions!',
    date: '2026-12-01 00:36 IST',
    priority: 'high',
    pillarTag: '2 Articles / Week',
    actionRequired: 'Reply to top reader comments & repurpose thread into book pre-launch buzz.',
    handled: false,
  },
  {
    id: '1a23051f208e934c',
    from: 'The Singularity Point',
    subject: 'The Singularity Point - No. 10 - 1 Dec',
    date: '2026-12-01 12:06 IST',
    priority: 'normal',
    pillarTag: 'Publishing',
    actionRequired: 'Verify issue #10 deliverability and queue next CTA for your Dec 31 book.',
    handled: false,
  },
  {
    id: '1a2303cbd16f342f',
    from: 'LinkedIn Notifications',
    subject: 'Thomas, your posts got 40 impressions — AI Engineering conversations',
    date: '2026-12-01 11:43 IST',
    priority: 'normal',
    pillarTag: 'Marketing / US Remote',
    actionRequired: 'Comment on 2 Rust/AI Engineering posts to grow US remote network visibility.',
    handled: false,
  },
  {
    id: '1a22fc595b8cd303',
    from: 'Google Cloud',
    subject: 'Final call: Supercharge your AI skills',
    date: '2026-12-01 09:33 IST',
    priority: 'normal',
    pillarTag: 'AI / Sentinel-RAG',
    actionRequired: 'Scan for relevant RAG / Vertex / evaluation credits or archive.',
    handled: false,
  },
];

export const THOMAS_PROJECTS: AnchorProject[] = [
  {
    id: 'proj-book',
    name: 'Book Manuscript, Editing & Launch',
    category: 'book',
    deadline: '2026-12-31',
    progressPct: 48,
    currentMetricLabel: '100 pages drafted · Editing & Marketing 0%',
    statusNote:
      '30 days to Dec 31. Internet publishing benchmark: lock editing by Dec 16 so launch marketing & ARC reviews have a clean 14-day runway.',
    milestones: [
      {
        id: 'bk-1',
        title: 'Developmental & structural edit pass on all 100 pages',
        dueDate: '2026-12-08',
        done: false,
        priority: 'critical',
        sourceNote: '30-day self-publishing sprint: lock structure before copyediting.',
      },
      {
        id: 'bk-2',
        title: 'Line edit, proofread, and lock metadata (blurb, BISAC, bio)',
        dueDate: '2026-12-14',
        done: false,
        priority: 'critical',
        sourceNote: 'Align KDP/IngramSpark metadata identically across formats.',
      },
      {
        id: 'bk-3',
        title: 'Recruit 20–30 ARC readers & send advance digital proofs',
        dueDate: '2026-12-16',
        done: false,
        priority: 'high',
        sourceNote: 'Target 10+ launch-month reviews to trigger Amazon recommendations.',
      },
      {
        id: 'bk-4',
        title: 'Format interior PDF/EPUB, verify print proof & upload pre-order',
        dueDate: '2026-12-21',
        done: false,
        priority: 'high',
      },
      {
        id: 'bk-5',
        title: 'Create Canva 3D mockups, pitch 3 podcasts & schedule launch-week emails',
        dueDate: '2026-12-26',
        done: false,
        priority: 'high',
      },
      {
        id: 'bk-6',
        title: 'Launch Day blast (Newsletter, LinkedIn, HackerNoon, ARC reminder)',
        dueDate: '2026-12-31',
        done: false,
        priority: 'critical',
      },
    ],
  },
  {
    id: 'proj-sentinel-rag',
    name: 'Sentinel-RAG (Python Production RAG)',
    category: 'engineering',
    deadline: '2026-12-15',
    progressPct: 35,
    currentMetricLabel: '14 days remaining · Guardrails & Evals Sprint',
    statusNote:
      'Hard deadline Dec 15. Layered production RAG architecture: Ingestion + Hybrid BM25/Vector + Input/Output Sentinel Guardrails + RAGAS CI gate.',
    milestones: [
      {
        id: 'sr-1',
        title: 'Dual-index hybrid retrieval (BM25 + Dense Vector + RRF) with RBAC tenant filters',
        dueDate: '2026-12-04',
        done: false,
        priority: 'critical',
        sourceNote: 'Prevents cross-tenant data leaks and boosts recall.',
      },
      {
        id: 'sr-2',
        title: 'Two-stage Cross-Encoder reranking (top-50 -> top-5 context precision)',
        dueDate: '2026-12-06',
        done: false,
        priority: 'high',
      },
      {
        id: 'sr-3',
        title: 'Input/Output Sentinel: PII redaction, prompt-injection shield & hallucination fallback',
        dueDate: '2026-12-09',
        done: false,
        priority: 'critical',
      },
      {
        id: 'sr-4',
        title: 'Async FastAPI serving layer + structlog JSON + OpenTelemetry traces',
        dueDate: '2026-12-12',
        done: false,
        priority: 'high',
      },
      {
        id: 'sr-5',
        title: '100-sample golden dataset + RAGAS CI/CD gate (faithfulness >= 0.85) & Docker release',
        dueDate: '2026-12-15',
        done: false,
        priority: 'critical',
      },
    ],
  },
  {
    id: 'proj-rust-us',
    name: 'Rust Systems Developer (Remote US Track)',
    category: 'career',
    deadline: '2027-03-31',
    progressPct: 28,
    currentMetricLabel: 'Portfolio & Async Tokio Systems Track',
    statusNote:
      'US remote benchmarks (Cloudflare, AWS, Datadog, Fastly, Helius, Parity): prove systems depth via Tokio async networking, lock-free concurrency, and FFI/benchmarking.',
    milestones: [
      {
        id: 'rs-1',
        title: 'Master lifetimes, smart pointers (Arc/Mutex/RwLock) & zero-copy parsing',
        dueDate: '2026-12-18',
        done: false,
        priority: 'high',
      },
      {
        id: 'rs-2',
        title: 'Ship Portfolio #1: Multi-threaded Tokio TCP Proxy / Mini Load Balancer with benchmarks',
        dueDate: '2027-01-15',
        done: false,
        priority: 'critical',
        sourceNote: 'Top US remote signal: raw TCP streams + backpressure under load.',
      },
      {
        id: 'rs-3',
        title: 'Ship Portfolio #2: Concurrent In-Memory KV Store (RESP protocol + custom locking)',
        dueDate: '2027-02-15',
        done: false,
        priority: 'high',
      },
      {
        id: 'rs-4',
        title: 'US Remote EOR/Contractor outreach (Deel/Remote) + 10 targeted Rust applications/week',
        dueDate: '2027-03-31',
        done: false,
        priority: 'medium',
      },
    ],
  },
];

export const THOMAS_WEEKLY_QUOTAS: WeeklyQuota[] = [
  {
    id: 'quota-apps',
    label: 'Weekly App Releases',
    targetPerWeek: 2,
    completedThisWeek: 0,
    unit: 'apps',
    items: [
      { id: 'app-1', title: 'Digital Supervisor PWA (Encrypted Vault + 32 MCP Tools)', status: 'in-progress' },
      { id: 'app-2', title: 'Sentinel-RAG Guardrail Inspector Micro-App', status: 'planned' },
    ],
  },
  {
    id: 'quota-articles',
    label: 'Weekly Published Articles',
    targetPerWeek: 2,
    completedThisWeek: 0,
    unit: 'articles',
    items: [
      { id: 'art-1', title: 'Building Input/Output Sentinels for Production Python RAG', status: 'in-progress' },
      { id: 'art-2', title: 'Async Backpressure in Rust Tokio for High-Throughput Systems', status: 'planned' },
    ],
  },
];

export const THOMAS_DAILY_HABITS: DailyHabit[] = [
  {
    id: 'hab-skips',
    label: 'Jump Rope — 600 Skips (4 × 150)',
    category: 'fitness',
    targetValue: 600,
    currentValue: 150,
    unit: 'skips',
    segments: 4,
    notes: '4 micro-sessions spaced across the day to reset posture and focus.',
  },
  {
    id: 'hab-muscle',
    label: '4:00 PM Muscle-Building Exercise App',
    category: 'fitness',
    targetValue: 1,
    currentValue: 0,
    unit: 'session',
    blockedTime: '16:00',
    durationMinutes: 45,
    notes: 'Hard-locked daily calendar block at 4:00 PM. Zero meetings allowed.',
  },
  {
    id: 'hab-violin',
    label: 'Focused Violin Practice',
    category: 'craft',
    targetValue: 120,
    currentValue: 0,
    unit: 'mins',
    durationMinutes: 120,
    notes: '2 full hours daily: 25m scales/intonation, 35m etudes, 60m repertoire.',
  },
  {
    id: 'hab-gmail',
    label: 'Important Gmail Triage',
    category: 'comms',
    targetValue: 1,
    currentValue: 0,
    unit: 'digest',
    notes: 'Zero-inbox sweep of critical publishing, GitHub, and reader messages.',
  },
];

export const THOMAS_TIME_BLOCKS: TimeBlock[] = [
  { id: 'tb-1', start: '06:30', end: '07:00', title: 'Skip Session #1 (150) + Gmail Priority Triage', pillar: 'Fitness & Inbox', done: true },
  { id: 'tb-2', start: '07:00', end: '09:30', title: 'Deep Work: Book Editing Sprint (100p -> Final Polish)', pillar: 'Book Dec 31', done: false },
  { id: 'tb-3', start: '09:30', end: '10:00', title: 'Skip Session #2 (150) + Break', pillar: 'Fitness', done: false },
  { id: 'tb-4', start: '10:00', end: '12:30', title: 'Sentinel-RAG Python Build (Dec 15 Sprint)', pillar: 'Sentinel-RAG', done: false },
  { id: 'tb-5', start: '13:30', end: '15:30', title: 'Weekly App / Article Production & Rust Systems Lab', pillar: 'Apps / Rust', done: false },
  { id: 'tb-6', start: '15:30', end: '15:50', title: 'Skip Session #3 (150) + Prep', pillar: 'Fitness', done: false },
  { id: 'tb-7', start: '16:00', end: '16:45', title: 'BLOCKED: Muscle-Building Exercise App', pillar: 'Fitness (Locked)', locked: true, done: false },
  { id: 'tb-8', start: '17:30', end: '19:30', title: 'Focused Violin Practice (2 Hours)', pillar: 'Violin Craft', locked: true, done: false },
  { id: 'tb-9', start: '20:00', end: '20:20', title: 'Skip Session #4 (150) + Daily Milestone Sign-Off', pillar: 'Fitness & Review', done: false },
];

export function createThomasDefaultState(): SupervisorState {
  return {
    version: 1,
    updatedAt: '2026-12-01T15:15:00+05:30',
    theme: 'dark',
    profile: {
      name: 'Thomas Cherickal',
      email: 'thomascherickal@gmail.com',
      roleTitle: 'Book Author · Indie App Maker · Rust Systems Engineer · Violinist',
      presetId: 'thomas-polymath',
      selectedPresetIds: ['thomas-polymath'],
      timezone: 'Asia/Kolkata',
      workStart: '06:30',
      workEnd: '20:30',
      coachingPersona: 'conductor',
      briefSummary:
        'Book deadline Dec 31 (100 pages done, editing & marketing not started); 2 apps/week & 2 articles/week; upskilling to Rust Systems Developer (remote US); Sentinel-RAG Python due Dec 15; 4×/day 600 skips + 4:00 PM blocked muscle-building app; 2h daily focused violin practice; daily important Gmail coverage; Saturday goal-setting ritual.',
      setupCompleted: true,
      customWidgets: {
        showCommandRail: true,
        showGmailDigest: true,
        showViolinTimer: true,
        showSkipCounter: true,
        showRustTrack: true,
        showWeeklyQuotas: true,
      },
    },
    projects: THOMAS_PROJECTS,
    weeklyQuotas: THOMAS_WEEKLY_QUOTAS,
    habits: THOMAS_DAILY_HABITS,
    timeBlocks: THOMAS_TIME_BLOCKS,
    gmailDigest: THOMAS_LIVE_GMAIL_DIGEST,
    mcpConnectors: createDefaultMcpConnectors(),
    aiProviders: createDefaultAiProviders(),
    saturdayReviews: [
      {
        id: 'sat-2026-11-28',
        weekOf: '2026-11-28',
        pillarScores: {
          'Book (Dec 31)': 65,
          'Sentinel-RAG (Dec 15)': 55,
          'Apps & Articles (2+2)': 80,
          'Rust Systems Track': 60,
          'Fitness (600 Skips + 4pm)': 90,
          'Violin (2h/day)': 85,
          'Gmail & Comms': 75,
        },
        wins: 'Crossed 100 manuscript pages on the book; strong HackerNoon story traction; consistent 2h violin streak.',
        blockers: 'Book editing and launch marketing not started yet; Sentinel-RAG guardrails and RAGAS CI gate need focused 14-day push.',
        nextWeekTargets:
          '1. Finish structural edit of pages 1–50. 2. Complete Sentinel-RAG hybrid retrieval + reranker. 3. Ship 2 apps + 2 articles. 4. Hit 600 skips/day & 100% 4 PM workouts.',
        createdAt: '2026-11-28T18:00:00+05:30',
      },
    ],
    dailySchedule: createDefaultDailySchedule(),
    paypalConfig: {
      paymentLink: 'https://www.paypal.com/paypalme/digital-supervisor-pro',
      monthlyPriceUsd: 19,
      annualPriceUsd: 149,
      merchantLabel: 'Digital Supervisor Pro (PayPal Checkout)',
    },
  };
}

export type PresetCategory =
  | 'Creators & Media'
  | 'Engineering & Security'
  | 'C-Suite & Leadership'
  | 'Consulting & Freelance'
  | 'Academia & Students'
  | 'General';

export interface RolePresetTemplate {
  id: PresetId;
  category: PresetCategory;
  label: string;
  tagline: string;
  roleTitle: string;
  projects: AnchorProject[];
  weeklyQuotas: WeeklyQuota[];
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
}

export const ROLE_PRESETS: RolePresetTemplate[] = [
  {
    id: 'thomas-polymath',
    category: 'General',
    label: 'Polymath Creator (Thomas)',
    tagline: 'Book launch + Sentinel-RAG + 2 apps/2 articles + Rust + 600 skips + 4 PM workout + 2h violin',
    roleTitle: 'Book Author · Indie App Maker · Rust Systems Engineer · Violinist',
    projects: THOMAS_PROJECTS,
    weeklyQuotas: THOMAS_WEEKLY_QUOTAS,
    habits: THOMAS_DAILY_HABITS,
    timeBlocks: THOMAS_TIME_BLOCKS,
  },
  {
    id: 'author',
    category: 'Creators & Media',
    label: 'Book Author & Publisher',
    tagline: 'Manuscript drafting, editing sprints, ARC team & launch marketing',
    roleTitle: 'Author & Independent Publisher',
    projects: [
      {
        id: 'preset-auth-1',
        name: 'Book Manuscript & Launch Campaign',
        category: 'book',
        deadline: '2027-01-31',
        progressPct: 30,
        currentMetricLabel: 'Drafting & Editing Sprint',
        statusNote: 'Lock structural edit 14 days before launch.',
        milestones: [
          { id: 'pa-1', title: 'Complete full draft & cold read', dueDate: '2027-01-05', done: false, priority: 'critical' },
          { id: 'pa-2', title: 'Copyedit, proofread & finalize cover', dueDate: '2027-01-15', done: false, priority: 'high' },
          { id: 'pa-3', title: 'ARC distribution & launch email sequence', dueDate: '2027-01-25', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-auth-1', label: 'Weekly Newsletter / Essays', targetPerWeek: 2, completedThisWeek: 0, unit: 'essays', items: [] },
    ],
    habits: [
      { id: 'h-auth-1', label: 'Daily Word Count Sprint', category: 'craft', targetValue: 1500, currentValue: 0, unit: 'words' },
      { id: 'h-auth-2', label: 'Daily Walk & Movement', category: 'fitness', targetValue: 45, currentValue: 0, unit: 'mins', blockedTime: '17:00' },
    ],
    timeBlocks: [
      { id: 'tba-1', start: '07:00', end: '10:00', title: 'Deep Writing Block', pillar: 'Book', locked: true },
      { id: 'tba-2', start: '11:00', end: '12:30', title: 'Editing & Research', pillar: 'Publishing' },
      { id: 'tba-3', start: '17:00', end: '17:45', title: 'Movement & Recharge', pillar: 'Fitness', locked: true },
    ],
  },
  {
    id: 'indie-hacker',
    category: 'Consulting & Freelance',
    label: 'Indie Hacker & Maker',
    tagline: 'Rapid product shipping, distribution, and MRR growth',
    roleTitle: 'Indie Hacker & Product Founder',
    projects: [
      {
        id: 'preset-ih-1',
        name: 'Flagship SaaS v1 Launch',
        category: 'publishing',
        deadline: '2027-01-15',
        progressPct: 40,
        currentMetricLabel: 'MVP -> First 20 Paid Users',
        statusNote: 'Ship daily, talk to 5 users/day.',
        milestones: [
          { id: 'ih-1', title: 'Core PayPal/Stripe checkout & onboarding', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'ih-2', title: 'Product Hunt & Hacker News launch assets', dueDate: '2027-01-10', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-ih-1', label: 'Weekly Shipped Features / Apps', targetPerWeek: 2, completedThisWeek: 0, unit: 'ships', items: [] },
      { id: 'q-ih-2', label: 'Build-in-Public Posts', targetPerWeek: 5, completedThisWeek: 0, unit: 'posts', items: [] },
    ],
    habits: [
      { id: 'h-ih-1', label: 'Customer Outreach', category: 'comms', targetValue: 5, currentValue: 0, unit: 'DMs' },
      { id: 'h-ih-2', label: 'Strength Training', category: 'fitness', targetValue: 1, currentValue: 0, unit: 'session', blockedTime: '16:00' },
    ],
    timeBlocks: [
      { id: 'tbi-1', start: '08:00', end: '12:00', title: 'Ship Product Code', pillar: 'Build', locked: true },
      { id: 'tbi-2', start: '13:30', end: '15:30', title: 'Distribution & Marketing', pillar: 'Growth' },
      { id: 'tbi-3', start: '16:00', end: '17:00', title: 'Workout Block', pillar: 'Fitness', locked: true },
    ],
  },
  {
    id: 'software-engineer',
    category: 'Engineering & Security',
    label: 'Systems & AI Engineer',
    tagline: 'Deep technical builds, architecture, benchmarks & career upskilling',
    roleTitle: 'Senior Systems & AI Engineer',
    projects: [
      {
        id: 'preset-se-1',
        name: 'Production Systems Portfolio & Architecture',
        category: 'engineering',
        deadline: '2027-02-01',
        progressPct: 35,
        currentMetricLabel: 'Benchmarks + CI/CD Eval Suite',
        statusNote: 'Focus on memory safety, latency p99, and automated evals.',
        milestones: [
          { id: 'se-1', title: 'Core engine benchmarks & profiling', dueDate: '2026-12-22', done: false, priority: 'critical' },
          { id: 'se-2', title: 'Observability, load test & architecture blog', dueDate: '2027-01-20', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-se-1', label: 'Technical Deep-Dive Articles', targetPerWeek: 1, completedThisWeek: 0, unit: 'article', items: [] },
    ],
    habits: [
      { id: 'h-se-1', label: 'Systems Coding Kata', category: 'craft', targetValue: 90, currentValue: 0, unit: 'mins' },
      { id: 'h-se-2', label: 'Cardio / Mobility', category: 'fitness', targetValue: 45, currentValue: 0, unit: 'mins', blockedTime: '17:00' },
    ],
    timeBlocks: [
      { id: 'tbs-1', start: '09:00', end: '12:00', title: 'Deep Systems Implementation', pillar: 'Engineering', locked: true },
      { id: 'tbs-2', start: '14:00', end: '16:00', title: 'Code Review & Architecture', pillar: 'Engineering' },
    ],
  },
  {
    id: 'musician',
    category: 'Creators & Media',
    label: 'Performing Musician & Artist',
    tagline: 'Structured conservatory practice, repertoire mastery & recitals',
    roleTitle: 'Classical & Contemporary Musician',
    projects: [
      {
        id: 'preset-mu-1',
        name: 'Recital Repertoire & Recording',
        category: 'creative',
        deadline: '2027-01-30',
        progressPct: 45,
        currentMetricLabel: '3 Concert Pieces in Progress',
        statusNote: 'Record weekly dry runs to audit intonation and phrasing.',
        milestones: [
          { id: 'mu-1', title: 'Memorize Movement I & II at tempo', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'mu-2', title: 'Full unedited studio run-through recording', dueDate: '2027-01-15', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-mu-1', label: 'Recorded Practice Audits', targetPerWeek: 2, completedThisWeek: 0, unit: 'recordings', items: [] },
    ],
    habits: [
      { id: 'h-mu-1', label: 'Focused Instrument Practice', category: 'craft', targetValue: 120, currentValue: 0, unit: 'mins', durationMinutes: 120 },
      { id: 'h-mu-2', label: 'Posture & Endurance Conditioning', category: 'fitness', targetValue: 30, currentValue: 0, unit: 'mins' },
    ],
    timeBlocks: [
      { id: 'tbm-1', start: '08:00', end: '09:00', title: 'Scales, Tone & Intonation', pillar: 'Craft', locked: true },
      { id: 'tbm-2', start: '17:00', end: '18:00', title: 'Repertoire & Phrasing', pillar: 'Craft', locked: true },
    ],
  },
  {
    id: 'executive',
    category: 'C-Suite & Leadership',
    label: 'Executive & Strategist',
    tagline: 'OKR governance, inbox zero, high-leverage decisions & health',
    roleTitle: 'Founder & Executive Operator',
    projects: [
      {
        id: 'preset-ex-1',
        name: 'Q1 Strategic OKRs & Board Readiness',
        category: 'custom',
        deadline: '2027-01-31',
        progressPct: 50,
        currentMetricLabel: '4 Key Results Active',
        statusNote: 'Protect deep strategy blocks from reactive calendar creep.',
        milestones: [
          { id: 'ex-1', title: 'Finalize Q1 financial & hiring plan', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'ex-2', title: 'Publish company-wide OKR memo', dueDate: '2027-01-08', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-ex-1', label: 'Strategic 1:1s & Memo Reviews', targetPerWeek: 4, completedThisWeek: 0, unit: 'reviews', items: [] },
    ],
    habits: [
      { id: 'h-ex-1', label: 'Executive Inbox Zero', category: 'comms', targetValue: 1, currentValue: 0, unit: 'sweep' },
      { id: 'h-ex-2', label: 'Protected Workout', category: 'fitness', targetValue: 1, currentValue: 0, unit: 'session', blockedTime: '16:00' },
    ],
    timeBlocks: [
      { id: 'tbe-1', start: '08:00', end: '10:00', title: 'Strategic Deep Work', pillar: 'Strategy', locked: true },
      { id: 'tbe-2', start: '16:00', end: '17:00', title: 'Protected Training', pillar: 'Health', locked: true },
    ],
  },

  // --- 23 NEW PRESET TEMPLATES ---
  {
    id: 'technical-content-creator',
    category: 'Creators & Media',
    label: 'Technical Content Creator',
    tagline: 'Deep-dive tutorials, code repos, diagrams, newsletters & developer advocacy',
    roleTitle: 'Technical Content Creator & Dev Educator',
    projects: [
      {
        id: 'preset-tcc-1',
        name: 'Flagship Technical Series & Starter Repo',
        category: 'publishing',
        deadline: '2027-01-15',
        progressPct: 30,
        currentMetricLabel: 'Series Outline + Demo Code',
        statusNote: 'Every article ships with runnable GitHub code and architecture diagrams.',
        milestones: [
          { id: 'tcc-1', title: 'Build reproducible benchmark & reference repo', dueDate: '2026-12-18', done: false, priority: 'critical' },
          { id: 'tcc-2', title: 'Publish 4-part deep-dive tutorial & cross-post', dueDate: '2027-01-15', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-tcc-1', label: 'Long-Form Technical Articles', targetPerWeek: 2, completedThisWeek: 0, unit: 'articles', items: [] },
      { id: 'q-tcc-2', label: 'Code Walkthroughs / Diagrams', targetPerWeek: 3, completedThisWeek: 0, unit: 'assets', items: [] },
    ],
    habits: [
      { id: 'h-tcc-1', label: 'Hands-On Lab & Code Verification', category: 'craft', targetValue: 90, currentValue: 0, unit: 'mins' },
      { id: 'h-tcc-2', label: 'Community Q&A & Comment Replies', category: 'comms', targetValue: 20, currentValue: 0, unit: 'mins' },
    ],
    timeBlocks: [
      { id: 'tbtcc-1', start: '08:00', end: '10:30', title: 'Build Code Demos & Benchmarks', pillar: 'Engineering', locked: true },
      { id: 'tbtcc-2', start: '11:00', end: '13:00', title: 'Draft & Edit Technical Guide', pillar: 'Publishing' },
      { id: 'tbtcc-3', start: '15:00', end: '16:30', title: 'Diagrams, Distribution & Newsletter', pillar: 'Growth' },
    ],
  },
  {
    id: 'social-media-manager',
    category: 'Creators & Media',
    label: 'Social Media Manager',
    tagline: 'Multi-channel calendars, campaign analytics, community triage & brand voice',
    roleTitle: 'Social Media & Community Manager',
    projects: [
      {
        id: 'preset-smm-1',
        name: 'Q1 Omnichannel Campaign & Content Calendar',
        category: 'publishing',
        deadline: '2027-01-10',
        progressPct: 40,
        currentMetricLabel: '4 Channels · 30-Day Queue',
        statusNote: 'Batch-schedule evergreen assets and reserve slots for real-time trends.',
        milestones: [
          { id: 'smm-1', title: 'Lock 30-day editorial calendar & Canva asset kit', dueDate: '2026-12-15', done: false, priority: 'critical' },
          { id: 'smm-2', title: 'Deliver monthly engagement & conversion audit', dueDate: '2027-01-05', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-smm-1', label: 'Scheduled Multi-Platform Posts', targetPerWeek: 15, completedThisWeek: 0, unit: 'posts', items: [] },
      { id: 'q-smm-2', label: 'Analytics & Campaign Reports', targetPerWeek: 1, completedThisWeek: 0, unit: 'report', items: [] },
    ],
    habits: [
      { id: 'h-smm-1', label: 'DM & Comment Community Triage', category: 'comms', targetValue: 2, currentValue: 0, unit: 'sweeps' },
      { id: 'h-smm-2', label: 'Trend & Competitor Listening', category: 'mind', targetValue: 30, currentValue: 0, unit: 'mins' },
    ],
    timeBlocks: [
      { id: 'tbsmm-1', start: '09:00', end: '10:00', title: 'Community Triage & Trend Scan', pillar: 'Community', locked: true },
      { id: 'tbsmm-2', start: '10:30', end: '13:00', title: 'Batch Copywriting & Visual Assets', pillar: 'Content' },
      { id: 'tbsmm-3', start: '15:00', end: '16:30', title: 'Scheduling & KPI Dashboards', pillar: 'Analytics' },
    ],
  },
  {
    id: 'cybersecurity-specialist',
    category: 'Engineering & Security',
    label: 'Cybersecurity Specialist',
    tagline: 'Threat hunting, vulnerability triage, red/blue team drills & compliance audits',
    roleTitle: 'Cybersecurity & AppSec Specialist',
    projects: [
      {
        id: 'preset-sec-1',
        name: 'Zero-Trust Hardening & CVE Remediation Sprint',
        category: 'engineering',
        deadline: '2026-12-30',
        progressPct: 45,
        currentMetricLabel: 'Critical/High CVEs & SIEM Rules',
        statusNote: 'Prioritize exploitable perimeter exposures and supply-chain scanners (OSV/SBOM).',
        milestones: [
          { id: 'sec-1', title: 'Triage all Critical/High SAST, DAST & OSV-Scanner findings', dueDate: '2026-12-12', done: false, priority: 'critical' },
          { id: 'sec-2', title: 'Run tabletop incident-response & red-team drill', dueDate: '2026-12-22', done: false, priority: 'high' },
          { id: 'sec-3', title: 'Sign off SOC2/ISO-27001 control evidence pack', dueDate: '2026-12-30', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-sec-1', label: 'Security Reviews / Threat Models', targetPerWeek: 3, completedThisWeek: 0, unit: 'reviews', items: [] },
      { id: 'q-sec-2', label: 'Detection Rules / Patch Verifications', targetPerWeek: 5, completedThisWeek: 0, unit: 'fixes', items: [] },
    ],
    habits: [
      { id: 'h-sec-1', label: 'CVE / Threat Intel Briefing', category: 'mind', targetValue: 30, currentValue: 0, unit: 'mins' },
      { id: 'h-sec-2', label: 'SIEM & Alert Hygiene Sweep', category: 'comms', targetValue: 1, currentValue: 0, unit: 'sweep' },
    ],
    timeBlocks: [
      { id: 'tbsec-1', start: '08:30', end: '09:30', title: 'Threat Intel & Alert Triage', pillar: 'SecOps', locked: true },
      { id: 'tbsec-2', start: '10:00', end: '12:30', title: 'Pen-Testing / Threat Modeling', pillar: 'AppSec' },
      { id: 'tbsec-3', start: '14:00', end: '16:30', title: 'Remediation Verification & Runbooks', pillar: 'Compliance' },
    ],
  },
  {
    id: 'devops-engineer',
    category: 'Engineering & Security',
    label: 'DevOps Engineer',
    tagline: 'CI/CD pipelines, Kubernetes/IaC reliability, SLOs & zero-downtime releases',
    roleTitle: 'Senior DevOps & SRE Engineer',
    projects: [
      {
        id: 'preset-ops-1',
        name: 'Zero-Downtime CI/CD & Observability Migration',
        category: 'engineering',
        deadline: '2027-01-15',
        progressPct: 38,
        currentMetricLabel: '99.95% SLO · Terraform & OpenTelemetry',
        statusNote: 'Automate rollbacks, trim build times, and eliminate manual toil.',
        milestones: [
          { id: 'ops-1', title: 'Codify production infra in Terraform with drift checks', dueDate: '2026-12-18', done: false, priority: 'critical' },
          { id: 'ops-2', title: 'Deploy OpenTelemetry + p95/p99 SLO burn-rate alerts', dueDate: '2027-01-05', done: false, priority: 'high' },
          { id: 'ops-3', title: 'Execute chaos failover & disaster recovery drill', dueDate: '2027-01-15', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-ops-1', label: 'Toil-Eliminating Automations', targetPerWeek: 2, completedThisWeek: 0, unit: 'PRs', items: [] },
      { id: 'q-ops-2', label: 'Postmortem / Runbook Updates', targetPerWeek: 2, completedThisWeek: 0, unit: 'docs', items: [] },
    ],
    habits: [
      { id: 'h-ops-1', label: 'SLO, Error Budget & Cost Dashboard Check', category: 'comms', targetValue: 1, currentValue: 0, unit: 'audit' },
      { id: 'h-ops-2', label: 'Physical Reset & Mobility', category: 'fitness', targetValue: 40, currentValue: 0, unit: 'mins', blockedTime: '17:00' },
    ],
    timeBlocks: [
      { id: 'tbops-1', start: '09:00', end: '09:45', title: 'SLO, Alerts & Pipeline Health', pillar: 'Reliability', locked: true },
      { id: 'tbops-2', start: '10:00', end: '13:00', title: 'IaC, CI/CD & Cluster Engineering', pillar: 'Platform' },
      { id: 'tbops-3', start: '14:30', end: '16:30', title: 'Release Reviews & On-Call Handoff', pillar: 'Operations' },
    ],
  },
  {
    id: 'cto',
    category: 'C-Suite & Leadership',
    label: 'CTO',
    tagline: 'Technical vision, architecture governance, engineering velocity & hiring',
    roleTitle: 'Chief Technology Officer (CTO)',
    projects: [
      {
        id: 'preset-cto-1',
        name: '2027 Platform Architecture & Engineering Roadmap',
        category: 'engineering',
        deadline: '2027-01-31',
        progressPct: 45,
        currentMetricLabel: 'Scalability · Security · Hiring Plan',
        statusNote: 'Align technical bets directly to revenue, reliability, and developer velocity.',
        milestones: [
          { id: 'cto-1', title: 'Sign off Q1 RFCs and core reliability budget', dueDate: '2026-12-19', done: false, priority: 'critical' },
          { id: 'cto-2', title: 'Deliver board technology & risk briefing', dueDate: '2027-01-20', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-cto-1', label: 'Architecture RFC / Design Reviews', targetPerWeek: 3, completedThisWeek: 0, unit: 'reviews', items: [] },
      { id: 'q-cto-2', label: 'VP/Staff 1:1s & Hiring Loops', targetPerWeek: 5, completedThisWeek: 0, unit: 'sessions', items: [] },
    ],
    habits: [
      { id: 'h-cto-1', label: 'Engineering Metrics & Incident Pulse', category: 'comms', targetValue: 1, currentValue: 0, unit: 'review' },
      { id: 'h-cto-2', label: 'Hands-On Technical Exploration', category: 'craft', targetValue: 45, currentValue: 0, unit: 'mins' },
    ],
    timeBlocks: [
      { id: 'tbcto-1', start: '08:00', end: '10:00', title: 'Architecture Strategy & RFCs', pillar: 'Tech Vision', locked: true },
      { id: 'tbcto-2', start: '10:30', end: '13:00', title: 'Leadership 1:1s & Hiring', pillar: 'Org' },
      { id: 'tbcto-3', start: '15:00', end: '16:30', title: 'Customer/Board Tech Alignment', pillar: 'Executive' },
    ],
  },
  {
    id: 'ceo',
    category: 'C-Suite & Leadership',
    label: 'CEO',
    tagline: 'Company vision, capital allocation, key hires, board & revenue growth',
    roleTitle: 'Chief Executive Officer (CEO)',
    projects: [
      {
        id: 'preset-ceo-1',
        name: 'Annual Operating Plan, Fundraising & Key Accounts',
        category: 'custom',
        deadline: '2027-01-31',
        progressPct: 50,
        currentMetricLabel: 'ARR · Runway · Executive Team',
        statusNote: 'Focus relentlessly on vision, cash, culture, and top-3 company bets.',
        milestones: [
          { id: 'ceo-1', title: 'Lock 2027 operating plan with CFO & leadership', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'ceo-2', title: 'Send Q4 investor update & board deck', dueDate: '2027-01-12', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-ceo-1', label: 'Key Customer / Investor Calls', targetPerWeek: 5, completedThisWeek: 0, unit: 'calls', items: [] },
      { id: 'q-ceo-2', label: 'Executive Alignment 1:1s', targetPerWeek: 6, completedThisWeek: 0, unit: '1:1s', items: [] },
    ],
    habits: [
      { id: 'h-ceo-1', label: 'Priority Decision & Inbox Sweep', category: 'comms', targetValue: 1, currentValue: 0, unit: 'sweep' },
      { id: 'h-ceo-2', label: 'Protected Exercise & Recovery', category: 'fitness', targetValue: 1, currentValue: 0, unit: 'session', blockedTime: '07:00' },
    ],
    timeBlocks: [
      { id: 'tbceo-1', start: '08:30', end: '10:30', title: 'Uninterrupted Strategy & Capital Allocation', pillar: 'Vision', locked: true },
      { id: 'tbceo-2', start: '11:00', end: '15:00', title: 'Customers, Investors & Exec 1:1s', pillar: 'Growth' },
      { id: 'tbceo-3', start: '16:00', end: '17:00', title: 'Decision Unblocking & All-Hands Comms', pillar: 'Leadership' },
    ],
  },
  {
    id: 'cio',
    category: 'C-Suite & Leadership',
    label: 'CIO',
    tagline: 'Enterprise IT modernization, ERP/SaaS governance, vendor SLAs & cyber resilience',
    roleTitle: 'Chief Information Officer (CIO)',
    projects: [
      {
        id: 'preset-cio-1',
        name: 'Enterprise IT Modernization & SaaS Consolidation',
        category: 'engineering',
        deadline: '2027-02-15',
        progressPct: 42,
        currentMetricLabel: 'IT Spend Efficiency · Zero-Trust Rollout',
        statusNote: 'Eliminate shadow IT, enforce SSO/MFA, and optimize cloud & SaaS contracts.',
        milestones: [
          { id: 'cio-1', title: 'Audit SaaS portfolio & identify 20% license savings', dueDate: '2026-12-22', done: false, priority: 'critical' },
          { id: 'cio-2', title: 'Complete ERP & Identity Provider migration milestone', dueDate: '2027-02-01', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-cio-1', label: 'Vendor & SLA Governance Reviews', targetPerWeek: 3, completedThisWeek: 0, unit: 'reviews', items: [] },
      { id: 'q-cio-2', label: 'Business-Unit IT Syncs', targetPerWeek: 4, completedThisWeek: 0, unit: 'syncs', items: [] },
    ],
    habits: [
      { id: 'h-cio-1', label: 'Enterprise Uptime & Security Posture Check', category: 'comms', targetValue: 1, currentValue: 0, unit: 'check' },
      { id: 'h-cio-2', label: 'Daily Walk / Health Block', category: 'fitness', targetValue: 45, currentValue: 0, unit: 'mins', blockedTime: '17:30' },
    ],
    timeBlocks: [
      { id: 'tbcio-1', start: '08:30', end: '10:00', title: 'IT Portfolio & Budget Governance', pillar: 'Governance', locked: true },
      { id: 'tbcio-2', start: '10:30', end: '13:00', title: 'Enterprise Architecture & Vendor Reviews', pillar: 'Systems' },
      { id: 'tbcio-3', start: '14:30', end: '16:30', title: 'Stakeholder Alignment & Security Sync', pillar: 'Operations' },
    ],
  },
  {
    id: 'caio',
    category: 'C-Suite & Leadership',
    label: 'CAIO',
    tagline: 'Enterprise AI strategy, governance, ROI evaluation, agents & responsible AI',
    roleTitle: 'Chief AI Officer (CAIO)',
    projects: [
      {
        id: 'preset-caio-1',
        name: 'Enterprise AI Governance & Production Agent Rollout',
        category: 'engineering',
        deadline: '2027-01-31',
        progressPct: 35,
        currentMetricLabel: '3 Production AI Workflows · Eval Gates',
        statusNote: 'Move pilots to measurable ROI with strict PII guardrails, eval benchmarks, and EU/NIST compliance.',
        milestones: [
          { id: 'caio-1', title: 'Publish Enterprise AI Policy & Red-Teaming Standard', dueDate: '2026-12-18', done: false, priority: 'critical' },
          { id: 'caio-2', title: 'Graduate 2 high-ROI RAG/Agent workflows to production', dueDate: '2027-01-20', done: false, priority: 'critical' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-caio-1', label: 'AI Use-Case ROI & Eval Audits', targetPerWeek: 3, completedThisWeek: 0, unit: 'audits', items: [] },
      { id: 'q-caio-2', label: 'Executive AI Literacy Briefings', targetPerWeek: 2, completedThisWeek: 0, unit: 'briefings', items: [] },
    ],
    habits: [
      { id: 'h-caio-1', label: 'Frontier Model & Regulation Scan', category: 'mind', targetValue: 30, currentValue: 0, unit: 'mins' },
      { id: 'h-caio-2', label: 'Eval & Safety Dashboard Review', category: 'comms', targetValue: 1, currentValue: 0, unit: 'review' },
    ],
    timeBlocks: [
      { id: 'tbcaio-1', start: '08:30', end: '10:30', title: 'AI Strategy, ROI & Risk Governance', pillar: 'AI Strategy', locked: true },
      { id: 'tbcaio-2', start: '11:00', end: '13:00', title: 'Model/Agent Engineering Reviews', pillar: 'Delivery' },
      { id: 'tbcaio-3', start: '14:30', end: '16:30', title: 'Board, Legal & Business Unit Adoption', pillar: 'Governance' },
    ],
  },
  {
    id: 'cfo',
    category: 'C-Suite & Leadership',
    label: 'CFO',
    tagline: 'Cash flow, FP&A forecasting, audit readiness, unit economics & board reporting',
    roleTitle: 'Chief Financial Officer (CFO)',
    projects: [
      {
        id: 'preset-cfo-1',
        name: 'Year-End Close, Audit & 2027 FP&A Model',
        category: 'custom',
        deadline: '2027-01-20',
        progressPct: 48,
        currentMetricLabel: 'Runway · Gross Margin · Audit Pack',
        statusNote: 'Maintain tight burn-multiple discipline and clean scenario forecasts.',
        milestones: [
          { id: 'cfo-1', title: 'Lock Q4 close checklist & cash-flow forecast', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'cfo-2', title: 'Finalize 2027 departmental budgets & board financials', dueDate: '2027-01-15', done: false, priority: 'critical' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-cfo-1', label: 'Cash & Variance Reviews', targetPerWeek: 2, completedThisWeek: 0, unit: 'reviews', items: [] },
      { id: 'q-cfo-2', label: 'Contract / Pricing Sign-Offs', targetPerWeek: 4, completedThisWeek: 0, unit: 'approvals', items: [] },
    ],
    habits: [
      { id: 'h-cfo-1', label: 'Daily Treasury & Cash Position Check', category: 'comms', targetValue: 1, currentValue: 0, unit: 'check' },
      { id: 'h-cfo-2', label: 'Protected Exercise', category: 'fitness', targetValue: 45, currentValue: 0, unit: 'mins', blockedTime: '17:00' },
    ],
    timeBlocks: [
      { id: 'tbcfo-1', start: '08:30', end: '10:30', title: 'FP&A Modeling & Unit Economics', pillar: 'Finance', locked: true },
      { id: 'tbcfo-2', start: '11:00', end: '13:00', title: 'Controller, Audit & Tax Sync', pillar: 'Compliance' },
      { id: 'tbcfo-3', start: '14:30', end: '16:30', title: 'Exec Budget & Investor Relations', pillar: 'Strategy' },
    ],
  },
  {
    id: 'youtuber',
    category: 'Creators & Media',
    label: 'YouTuber',
    tagline: 'Hook/thumbnail ideation, scripting, filming, editing & retention analytics',
    roleTitle: 'YouTube Creator & Video Producer',
    projects: [
      {
        id: 'preset-yt-1',
        name: 'High-Retention Video Pipeline & Channel Sprint',
        category: 'creative',
        deadline: '2026-12-31',
        progressPct: 35,
        currentMetricLabel: 'Title/Thumbnail First · 4 Flagship Videos',
        statusNote: 'Validate title & thumbnail CTR before writing a single line of script.',
        milestones: [
          { id: 'yt-1', title: 'Lock 4 titles, 3 thumbnail concepts each & hooks', dueDate: '2026-12-08', done: false, priority: 'critical' },
          { id: 'yt-2', title: 'Batch-film & edit December flagship uploads', dueDate: '2026-12-22', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-yt-1', label: 'Long-Form YouTube Uploads', targetPerWeek: 1, completedThisWeek: 0, unit: 'video', items: [] },
      { id: 'q-yt-2', label: 'YouTube Shorts / Clips', targetPerWeek: 4, completedThisWeek: 0, unit: 'shorts', items: [] },
    ],
    habits: [
      { id: 'h-yt-1', label: 'Scriptwriting & Packaging Sprint', category: 'craft', targetValue: 90, currentValue: 0, unit: 'mins' },
      { id: 'h-yt-2', label: 'Retention Graph & Comment Audit', category: 'comms', targetValue: 20, currentValue: 0, unit: 'mins' },
    ],
    timeBlocks: [
      { id: 'tbyt-1', start: '08:30', end: '10:30', title: 'Titles, Thumbnails & Scripting', pillar: 'Packaging', locked: true },
      { id: 'tbyt-2', start: '11:00', end: '14:00', title: 'Studio Filming / B-Roll', pillar: 'Production' },
      { id: 'tbyt-3', start: '15:00', end: '17:30', title: 'Editing, Sound & Shorts Cutdowns', pillar: 'Post' },
    ],
  },
  {
    id: 'social-media-influencer',
    category: 'Creators & Media',
    label: 'Social Media Influencer',
    tagline: 'Daily short-form reels, brand sponsorships, audience growth & engagement',
    roleTitle: 'Social Media Influencer & Brand Partner',
    projects: [
      {
        id: 'preset-inf-1',
        name: 'Brand Partnership Pipeline & Audience Growth Sprint',
        category: 'publishing',
        deadline: '2027-01-15',
        progressPct: 40,
        currentMetricLabel: 'Media Kit · 3 Active Brand Deals',
        statusNote: 'Balance authentic daily storytelling with high-converting sponsor deliverables.',
        milestones: [
          { id: 'inf-1', title: 'Refresh media kit with latest reach & conversion metrics', dueDate: '2026-12-12', done: false, priority: 'high' },
          { id: 'inf-2', title: 'Deliver Q4 sponsored reels & invoice partners', dueDate: '2026-12-28', done: false, priority: 'critical' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-inf-1', label: 'Reels / TikToks / Shorts', targetPerWeek: 7, completedThisWeek: 0, unit: 'reels', items: [] },
      { id: 'q-inf-2', label: 'Brand Pitches / Collab Outreach', targetPerWeek: 5, completedThisWeek: 0, unit: 'pitches', items: [] },
    ],
    habits: [
      { id: 'h-inf-1', label: 'Stories & Audience DM Engagement', category: 'comms', targetValue: 30, currentValue: 0, unit: 'mins' },
      { id: 'h-inf-2', label: 'Fitness & Camera-Ready Wellness', category: 'fitness', targetValue: 45, currentValue: 0, unit: 'mins', blockedTime: '16:00' },
    ],
    timeBlocks: [
      { id: 'tbinf-1', start: '09:00', end: '11:00', title: 'Shoot Reels & Lifestyle Content', pillar: 'Creation', locked: true },
      { id: 'tbinf-2', start: '12:00', end: '14:00', title: 'Editing, Captions & Posting', pillar: 'Publishing' },
      { id: 'tbinf-3', start: '14:30', end: '15:45', title: 'Brand Deals, Contracts & DMs', pillar: 'Monetization' },
    ],
  },
  {
    id: 'music-teacher',
    category: 'Creators & Media',
    label: 'Music Teacher',
    tagline: 'Student lesson plans, studio scheduling, recital prep & personal practice',
    roleTitle: 'Music Educator & Studio Director',
    projects: [
      {
        id: 'preset-mt-1',
        name: 'Winter Student Recital & Curriculum Pack',
        category: 'creative',
        deadline: '2026-12-28',
        progressPct: 55,
        currentMetricLabel: '18 Active Students · Program Locked',
        statusNote: 'Keep lesson notes structured per student and protect daily personal practice.',
        milestones: [
          { id: 'mt-1', title: 'Finalize recital repertoire order & accompanist rehearsals', dueDate: '2026-12-14', done: false, priority: 'critical' },
          { id: 'mt-2', title: 'Send practice rubrics & recital logistics to parents', dueDate: '2026-12-20', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-mt-1', label: 'Student Lesson Progress Logs', targetPerWeek: 15, completedThisWeek: 0, unit: 'logs', items: [] },
      { id: 'q-mt-2', label: 'Custom Etude / Theory Worksheets', targetPerWeek: 2, completedThisWeek: 0, unit: 'sheets', items: [] },
    ],
    habits: [
      { id: 'h-mt-1', label: 'Personal Instrument Practice', category: 'craft', targetValue: 60, currentValue: 0, unit: 'mins', durationMinutes: 60 },
      { id: 'h-mt-2', label: 'Parent / Student Schedule Comms', category: 'comms', targetValue: 1, currentValue: 0, unit: 'sweep' },
    ],
    timeBlocks: [
      { id: 'tbmt-1', start: '08:30', end: '09:30', title: 'Personal Instrument Practice', pillar: 'Craft', locked: true },
      { id: 'tbmt-2', start: '10:00', end: '12:00', title: 'Lesson Prep, Sheet Music & Admin', pillar: 'Curriculum' },
      { id: 'tbmt-3', start: '14:30', end: '19:00', title: 'Student Teaching Studio Block', pillar: 'Teaching', locked: true },
    ],
  },
  {
    id: 'forward-deployed-engineer',
    category: 'Engineering & Security',
    label: 'Forward Deployed Engineer',
    tagline: 'Customer-embedded engineering, rapid prototyping, production rollouts & feedback loops',
    roleTitle: 'Forward Deployed Software Engineer (FDE)',
    projects: [
      {
        id: 'preset-fde-1',
        name: 'Enterprise Customer Production Go-Live',
        category: 'engineering',
        deadline: '2026-12-22',
        progressPct: 45,
        currentMetricLabel: 'Data Pipelines + Custom Workflows Live',
        statusNote: 'Ship high-impact customer outcomes fast, then upstream reusable primitives to core product.',
        milestones: [
          { id: 'fde-1', title: 'Integrate customer data sources & pass UAT sign-off', dueDate: '2026-12-12', done: false, priority: 'critical' },
          { id: 'fde-2', title: 'Production cutover + executive value readout', dueDate: '2026-12-22', done: false, priority: 'critical' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-fde-1', label: 'Customer-Facing Demos / Shipped PRs', targetPerWeek: 4, completedThisWeek: 0, unit: 'ships', items: [] },
      { id: 'q-fde-2', label: 'Core Product Feedback RFCs', targetPerWeek: 1, completedThisWeek: 0, unit: 'RFC', items: [] },
    ],
    habits: [
      { id: 'h-fde-1', label: 'Customer Blocker & Slack/Email Triage', category: 'comms', targetValue: 2, currentValue: 0, unit: 'sweeps' },
      { id: 'h-fde-2', label: 'Travel-Friendly Workout', category: 'fitness', targetValue: 35, currentValue: 0, unit: 'mins' },
    ],
    timeBlocks: [
      { id: 'tbfde-1', start: '08:30', end: '09:30', title: 'Customer Standup & Blocker Triage', pillar: 'Customer', locked: true },
      { id: 'tbfde-2', start: '09:30', end: '13:00', title: 'Rapid Prototyping & Production Code', pillar: 'Build', locked: true },
      { id: 'tbfde-3', start: '14:00', end: '16:30', title: 'Stakeholder Demos & Core Product Sync', pillar: 'Impact' },
    ],
  },
  {
    id: 'ai-consultant',
    category: 'Consulting & Freelance',
    label: 'AI Consultant',
    tagline: 'AI readiness audits, ROI roadmaps, vendor evaluation & enterprise workshops',
    roleTitle: 'Independent AI Strategy & Systems Consultant',
    projects: [
      {
        id: 'preset-aic-1',
        name: 'Client AI Transformation Roadmap & Pilot Delivery',
        category: 'engineering',
        deadline: '2027-01-15',
        progressPct: 40,
        currentMetricLabel: 'Discovery -> Architecture -> ROI Case',
        statusNote: 'Anchor every recommendation in measurable cost savings, latency, and governance.',
        milestones: [
          { id: 'aic-1', title: 'Deliver executive AI readiness & data-quality audit', dueDate: '2026-12-16', done: false, priority: 'critical' },
          { id: 'aic-2', title: 'Present 90-day implementation roadmap & PoC', dueDate: '2027-01-10', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-aic-1', label: 'Client Deliverables / Workshops', targetPerWeek: 2, completedThisWeek: 0, unit: 'sessions', items: [] },
      { id: 'q-aic-2', label: 'Outbound Proposals & Thought Leadership', targetPerWeek: 3, completedThisWeek: 0, unit: 'items', items: [] },
    ],
    habits: [
      { id: 'h-aic-1', label: 'AI Benchmarks & Case-Study Research', category: 'mind', targetValue: 40, currentValue: 0, unit: 'mins' },
      { id: 'h-aic-2', label: 'Pipeline & Client Follow-Ups', category: 'comms', targetValue: 3, currentValue: 0, unit: 'touches' },
    ],
    timeBlocks: [
      { id: 'tbaic-1', start: '08:30', end: '11:30', title: 'Client Architecture & PoC Delivery', pillar: 'Billable', locked: true },
      { id: 'tbaic-2', start: '13:00', end: '15:00', title: 'Executive Workshops & Discovery Calls', pillar: 'Clients' },
      { id: 'tbaic-3', start: '15:30', end: '17:00', title: 'Proposals, Billing & LinkedIn Authority', pillar: 'Pipeline' },
    ],
  },
  {
    id: 'generative-ai-consultant',
    category: 'Consulting & Freelance',
    label: 'Generative AI Consultant',
    tagline: 'Production RAG, agentic workflows, prompt/eval engineering & guardrail audits',
    roleTitle: 'Generative AI & Agentic Systems Consultant',
    projects: [
      {
        id: 'preset-gaic-1',
        name: 'Enterprise RAG + Multi-Agent Production Deployment',
        category: 'engineering',
        deadline: '2026-12-28',
        progressPct: 35,
        currentMetricLabel: 'RAGAS >= 0.85 · Guardrails Active',
        statusNote: 'Eliminate hallucinations with hybrid retrieval, golden eval sets, and MCP tool governance.',
        milestones: [
          { id: 'gaic-1', title: 'Ship golden evaluation harness & prompt regression CI', dueDate: '2026-12-14', done: false, priority: 'critical' },
          { id: 'gaic-2', title: 'Deploy guarded multi-agent workflow with cost telemetry', dueDate: '2026-12-28', done: false, priority: 'critical' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-gaic-1', label: 'Eval Suites / Agent Prototypes', targetPerWeek: 2, completedThisWeek: 0, unit: 'builds', items: [] },
      { id: 'q-gaic-2', label: 'GenAI Architecture Advisory Calls', targetPerWeek: 3, completedThisWeek: 0, unit: 'calls', items: [] },
    ],
    habits: [
      { id: 'h-gaic-1', label: 'New Model / MCP Tool Evaluation', category: 'craft', targetValue: 45, currentValue: 0, unit: 'mins' },
      { id: 'h-gaic-2', label: 'Client Token-Cost & Latency Check', category: 'comms', targetValue: 1, currentValue: 0, unit: 'audit' },
    ],
    timeBlocks: [
      { id: 'tbgaic-1', start: '08:30', end: '12:00', title: 'RAG, Agents & Guardrail Engineering', pillar: 'GenAI Build', locked: true },
      { id: 'tbgaic-2', start: '13:30', end: '15:30', title: 'Eval Runs & Prompt Optimization', pillar: 'Quality' },
      { id: 'tbgaic-3', start: '16:00', end: '17:30', title: 'Client Readouts & Proposal Scoping', pillar: 'Advisory' },
    ],
  },
  {
    id: 'freelancer',
    category: 'Consulting & Freelance',
    label: 'Freelancer',
    tagline: 'Billable client sprints, invoicing, lead generation & scope protection',
    roleTitle: 'Independent Freelancer & Solo Business Owner',
    projects: [
      {
        id: 'preset-fr-1',
        name: 'Active Client Milestones & Retainer Renewal',
        category: 'custom',
        deadline: '2026-12-30',
        progressPct: 50,
        currentMetricLabel: '2 Active Contracts · 1 Pipeline Lead',
        statusNote: 'Protect 70% billable delivery time and 30% pipeline/admin so income never dips.',
        milestones: [
          { id: 'fr-1', title: 'Deliver Milestone #2 & collect client approval', dueDate: '2026-12-15', done: false, priority: 'critical' },
          { id: 'fr-2', title: 'Send December invoices & propose Q1 retainer', dueDate: '2026-12-28', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-fr-1', label: 'Billable Deep-Work Hours', targetPerWeek: 28, completedThisWeek: 0, unit: 'hrs', items: [] },
      { id: 'q-fr-2', label: 'Warm Lead Outreach / Proposals', targetPerWeek: 5, completedThisWeek: 0, unit: 'pitches', items: [] },
    ],
    habits: [
      { id: 'h-fr-1', label: 'Time-Log & Invoice Hygiene', category: 'comms', targetValue: 1, currentValue: 0, unit: 'log' },
      { id: 'h-fr-2', label: 'Daily Exercise Break', category: 'fitness', targetValue: 40, currentValue: 0, unit: 'mins', blockedTime: '16:30' },
    ],
    timeBlocks: [
      { id: 'tbfr-1', start: '08:30', end: '12:30', title: 'Billable Client Delivery Sprint', pillar: 'Billable', locked: true },
      { id: 'tbfr-2', start: '13:30', end: '15:30', title: 'Client Revisions & Calls', pillar: 'Delivery' },
      { id: 'tbfr-3', start: '15:30', end: '16:30', title: 'Lead Gen, Proposals & Invoicing', pillar: 'Pipeline' },
    ],
  },
  {
    id: 'consultant',
    category: 'Consulting & Freelance',
    label: 'Consultant',
    tagline: 'Executive problem-solving, slide/memo synthesis, client steering & engagements',
    roleTitle: 'Management & Strategy Consultant',
    projects: [
      {
        id: 'preset-con-1',
        name: 'Client Steering Committee Deliverable & Implementation',
        category: 'custom',
        deadline: '2027-01-12',
        progressPct: 45,
        currentMetricLabel: 'Diagnostic -> Recommendations -> SteerCo',
        statusNote: 'Lead with answer-first Pyramid Principle memos and crisp executive metrics.',
        milestones: [
          { id: 'con-1', title: 'Complete stakeholder interviews & quantitative model', dueDate: '2026-12-16', done: false, priority: 'critical' },
          { id: 'con-2', title: 'Finalize SteerCo deck & implementation tracker', dueDate: '2027-01-08', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-con-1', label: 'Client Workstream Check-Ins', targetPerWeek: 4, completedThisWeek: 0, unit: 'meetings', items: [] },
      { id: 'q-con-2', label: 'Executive Memos / Deck Sections', targetPerWeek: 3, completedThisWeek: 0, unit: 'deliverables', items: [] },
    ],
    habits: [
      { id: 'h-con-1', label: 'Client Inbox & Action-Item Sweep', category: 'comms', targetValue: 2, currentValue: 0, unit: 'sweeps' },
      { id: 'h-con-2', label: 'Protected Workout', category: 'fitness', targetValue: 40, currentValue: 0, unit: 'mins', blockedTime: '07:00' },
    ],
    timeBlocks: [
      { id: 'tbcon-1', start: '08:30', end: '11:30', title: 'Analysis, Modeling & Memo Synthesis', pillar: 'Deliverable', locked: true },
      { id: 'tbcon-2', start: '11:30', end: '15:00', title: 'Client Interviews & Workstreams', pillar: 'Client' },
      { id: 'tbcon-3', start: '15:30', end: '17:30', title: 'Deck Polish & Partner Review', pillar: 'Quality' },
    ],
  },
  {
    id: 'research-scientist',
    category: 'Academia & Students',
    label: 'Research Scientist',
    tagline: 'Hypothesis design, experiments, ablations, paper writing & peer review',
    roleTitle: 'Research Scientist',
    projects: [
      {
        id: 'preset-rsci-1',
        name: 'Conference Paper Submission & Reproducible Benchmark',
        category: 'engineering',
        deadline: '2027-01-25',
        progressPct: 40,
        currentMetricLabel: 'Experiments 60% · Draft 25%',
        statusNote: 'Lock main table and ablation runs 10 days before camera-ready deadline.',
        milestones: [
          { id: 'rsci-1', title: 'Complete core experiments & statistical significance ablations', dueDate: '2026-12-22', done: false, priority: 'critical' },
          { id: 'rsci-2', title: 'Draft full paper, figures & open-source reproduction script', dueDate: '2027-01-18', done: false, priority: 'critical' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-rsci-1', label: 'Logged Experiment / Ablation Runs', targetPerWeek: 5, completedThisWeek: 0, unit: 'runs', items: [] },
      { id: 'q-rsci-2', label: 'Literature Papers Annotated', targetPerWeek: 4, completedThisWeek: 0, unit: 'papers', items: [] },
    ],
    habits: [
      { id: 'h-rsci-1', label: 'Deep Experiment & Lab Notebook', category: 'craft', targetValue: 180, currentValue: 0, unit: 'mins' },
      { id: 'h-rsci-2', label: 'ArXiv / Journal Reading', category: 'mind', targetValue: 45, currentValue: 0, unit: 'mins' },
    ],
    timeBlocks: [
      { id: 'tbrsci-1', start: '08:30', end: '12:00', title: 'Experiments, Code & Data Analysis', pillar: 'Research', locked: true },
      { id: 'tbrsci-2', start: '13:30', end: '16:00', title: 'Manuscript Writing & Figures', pillar: 'Publication' },
      { id: 'tbrsci-3', start: '16:30', end: '17:30', title: 'Literature Review & Lab Sync', pillar: 'Reading' },
    ],
  },
  {
    id: 'phd-scholar',
    category: 'Academia & Students',
    label: 'PhD Scholar',
    tagline: 'Dissertation chapters, advisor meetings, publications & teaching duties',
    roleTitle: 'PhD Candidate & Doctoral Researcher',
    projects: [
      {
        id: 'preset-phd-1',
        name: 'Dissertation Chapter & Journal Manuscript',
        category: 'book',
        deadline: '2027-02-28',
        progressPct: 35,
        currentMetricLabel: 'Literature Review + Methodology',
        statusNote: 'Write every single weekday — small consistent pages beat pre-committee cramming.',
        milestones: [
          { id: 'phd-1', title: 'Submit Chapter 3 draft to advisor for feedback', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'phd-2', title: 'Complete data collection & analysis chapter', dueDate: '2027-02-10', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-phd-1', label: 'Dissertation Words Drafted', targetPerWeek: 3500, completedThisWeek: 0, unit: 'words', items: [] },
      { id: 'q-phd-2', label: 'Papers Synthesized in Notes', targetPerWeek: 5, completedThisWeek: 0, unit: 'papers', items: [] },
    ],
    habits: [
      { id: 'h-phd-1', label: 'Daily Dissertation Writing', category: 'craft', targetValue: 90, currentValue: 0, unit: 'mins' },
      { id: 'h-phd-2', label: 'Movement & Mental Decompression', category: 'fitness', targetValue: 40, currentValue: 0, unit: 'mins', blockedTime: '17:30' },
    ],
    timeBlocks: [
      { id: 'tbphd-1', start: '08:00', end: '10:00', title: 'Dissertation Writing (Zero Distractions)', pillar: 'Thesis', locked: true },
      { id: 'tbphd-2', start: '10:30', end: '13:30', title: 'Lab / Fieldwork / Data Analysis', pillar: 'Research' },
      { id: 'tbphd-3', start: '15:00', end: '17:00', title: 'TA Duties, Reading & Advisor Prep', pillar: 'Academia' },
    ],
  },
  {
    id: 'school-student',
    category: 'Academia & Students',
    label: 'School Student',
    tagline: 'Exam prep, homework completion, concept mastery, sports & balanced sleep',
    roleTitle: 'High School / Secondary Student',
    projects: [
      {
        id: 'preset-sch-1',
        name: 'Term Exams & Science/Math Mastery Plan',
        category: 'custom',
        deadline: '2027-01-15',
        progressPct: 35,
        currentMetricLabel: 'Core Subjects · Past Papers',
        statusNote: 'Use active recall and practice tests rather than passive re-reading.',
        milestones: [
          { id: 'sch-1', title: 'Finish syllabus revision notes for Math & Science', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'sch-2', title: 'Complete 5 timed mock papers & review mistakes', dueDate: '2027-01-10', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-sch-1', label: 'Practice Tests / Problem Sets', targetPerWeek: 4, completedThisWeek: 0, unit: 'sets', items: [] },
      { id: 'q-sch-2', label: 'Flashcard Revision Sessions', targetPerWeek: 5, completedThisWeek: 0, unit: 'sessions', items: [] },
    ],
    habits: [
      { id: 'h-sch-1', label: 'Focused Study & Homework', category: 'craft', targetValue: 120, currentValue: 0, unit: 'mins' },
      { id: 'h-sch-2', label: 'Outdoor Sports / Exercise', category: 'fitness', targetValue: 45, currentValue: 0, unit: 'mins', blockedTime: '17:00' },
    ],
    timeBlocks: [
      { id: 'tbsch-1', start: '15:30', end: '16:45', title: 'Homework & Daily Class Review', pillar: 'Academics', locked: true },
      { id: 'tbsch-2', start: '17:00', end: '17:45', title: 'Sports & Physical Activity', pillar: 'Fitness', locked: true },
      { id: 'tbsch-3', start: '18:30', end: '20:00', title: 'Exam Prep & Active Recall Practice', pillar: 'Mastery' },
    ],
  },
  {
    id: 'ug-student',
    category: 'Academia & Students',
    label: 'UG Student',
    tagline: 'Semester GPA, capstone projects, internship prep, DSA/portfolio & clubs',
    roleTitle: 'Undergraduate (UG) Student',
    projects: [
      {
        id: 'preset-ug-1',
        name: 'Semester Exams & Summer Internship Portfolio',
        category: 'career',
        deadline: '2027-01-20',
        progressPct: 30,
        currentMetricLabel: 'GPA Track + 2 Portfolio Projects',
        statusNote: 'Pair strong semester grades with real shipped projects and interview practice.',
        milestones: [
          { id: 'ug-1', title: 'Complete semester project & lab submissions', dueDate: '2026-12-18', done: false, priority: 'critical' },
          { id: 'ug-2', title: 'Finalize resume, GitHub portfolio & 15 internship applications', dueDate: '2027-01-15', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-ug-1', label: 'Assignments / Lab Deliverables', targetPerWeek: 3, completedThisWeek: 0, unit: 'tasks', items: [] },
      { id: 'q-ug-2', label: 'Internship / Skill-Building Sessions', targetPerWeek: 4, completedThisWeek: 0, unit: 'sessions', items: [] },
    ],
    habits: [
      { id: 'h-ug-1', label: 'Focused Coursework & Skill Practice', category: 'craft', targetValue: 120, currentValue: 0, unit: 'mins' },
      { id: 'h-ug-2', label: 'Gym / Campus Run', category: 'fitness', targetValue: 45, currentValue: 0, unit: 'mins', blockedTime: '17:30' },
    ],
    timeBlocks: [
      { id: 'tbug-1', start: '09:00', end: '13:00', title: 'Lectures, Labs & Notes', pillar: 'Degree' },
      { id: 'tbug-2', start: '14:30', end: '17:00', title: 'Assignments & Portfolio Build', pillar: 'Career', locked: true },
      { id: 'tbug-3', start: '17:30', end: '18:15', title: 'Workout / Sports', pillar: 'Fitness', locked: true },
    ],
  },
  {
    id: 'pg-student',
    category: 'Academia & Students',
    label: 'PG Student',
    tagline: 'Graduate seminars, thesis/capstone research, specialization & placements',
    roleTitle: 'Postgraduate (PG / Master’s) Student',
    projects: [
      {
        id: 'preset-pg-1',
        name: 'Master’s Thesis / Capstone & Specialized Placement',
        category: 'career',
        deadline: '2027-02-15',
        progressPct: 40,
        currentMetricLabel: 'Research Prototype + Job Pipeline',
        statusNote: 'Turn your graduate thesis into a showcase portfolio piece for senior roles.',
        milestones: [
          { id: 'pg-1', title: 'Defend thesis proposal & lock experimental design', dueDate: '2026-12-20', done: false, priority: 'critical' },
          { id: 'pg-2', title: 'Complete core implementation & placement mock interviews', dueDate: '2027-02-05', done: false, priority: 'high' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-pg-1', label: 'Seminar Readings & Critiques', targetPerWeek: 4, completedThisWeek: 0, unit: 'papers', items: [] },
      { id: 'q-pg-2', label: 'Thesis / Capstone Sprint Milestones', targetPerWeek: 2, completedThisWeek: 0, unit: 'deliverables', items: [] },
    ],
    habits: [
      { id: 'h-pg-1', label: 'Thesis & Deep Specialization Block', category: 'craft', targetValue: 150, currentValue: 0, unit: 'mins' },
      { id: 'h-pg-2', label: 'Exercise & Stress Reset', category: 'fitness', targetValue: 40, currentValue: 0, unit: 'mins', blockedTime: '17:00' },
    ],
    timeBlocks: [
      { id: 'tbpg-1', start: '08:30', end: '11:30', title: 'Thesis / Capstone Deep Work', pillar: 'Research', locked: true },
      { id: 'tbpg-2', start: '12:30', end: '15:30', title: 'Graduate Seminars & Coursework', pillar: 'Degree' },
      { id: 'tbpg-3', start: '18:00', end: '19:30', title: 'Career Outreach & Interview Prep', pillar: 'Placements' },
    ],
  },
  {
    id: 'research-scholar',
    category: 'Academia & Students',
    label: 'Research Scholar',
    tagline: 'Grant proposals, journal publications, literature synthesis & peer collaborations',
    roleTitle: 'Research Scholar & Academic Fellow',
    projects: [
      {
        id: 'preset-rsch-1',
        name: 'Peer-Reviewed Journal Paper & Grant Proposal',
        category: 'book',
        deadline: '2027-02-20',
        progressPct: 38,
        currentMetricLabel: 'Methodology + Grant Budget Draft',
        statusNote: 'Maintain a citation-verified literature matrix and submit ahead of grant portals.',
        milestones: [
          { id: 'rsch-1', title: 'Complete systematic literature synthesis & dataset validation', dueDate: '2026-12-24', done: false, priority: 'critical' },
          { id: 'rsch-2', title: 'Submit journal manuscript & fellowship grant application', dueDate: '2027-02-15', done: false, priority: 'critical' },
        ],
      },
    ],
    weeklyQuotas: [
      { id: 'q-rsch-1', label: 'Annotated Bibliography Entries', targetPerWeek: 6, completedThisWeek: 0, unit: 'entries', items: [] },
      { id: 'q-rsch-2', label: 'Manuscript / Grant Pages Drafted', targetPerWeek: 8, completedThisWeek: 0, unit: 'pages', items: [] },
    ],
    habits: [
      { id: 'h-rsch-1', label: 'Focused Scholarly Writing', category: 'craft', targetValue: 120, currentValue: 0, unit: 'mins' },
      { id: 'h-rsch-2', label: 'Daily Walk & Reflection', category: 'fitness', targetValue: 40, currentValue: 0, unit: 'mins', blockedTime: '17:00' },
    ],
    timeBlocks: [
      { id: 'tbrsch-1', start: '08:00', end: '10:30', title: 'Scholarly Writing & Grant Drafting', pillar: 'Publication', locked: true },
      { id: 'tbrsch-2', start: '11:00', end: '14:00', title: 'Experiments, Archives & Analysis', pillar: 'Research' },
      { id: 'tbrsch-3', start: '15:00', end: '16:45', title: 'Co-Author Sync & Literature Review', pillar: 'Collaboration' },
    ],
  },
  {
    id: 'custom',
    category: 'General',
    label: 'Blank Custom Canvas',
    tagline: 'Start from zero and tailor every milestone, habit, and MCP tool',
    roleTitle: 'Personal Digital Supervisor',
    projects: [],
    weeklyQuotas: [],
    habits: [],
    timeBlocks: [],
  },
];

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function mergeRolePresets(presetIds: PresetId[]): {
  roleTitle: string;
  projects: AnchorProject[];
  weeklyQuotas: WeeklyQuota[];
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
} {
  const chosen = presetIds
    .map((id) => ROLE_PRESETS.find((r) => r.id === id))
    .filter((r): r is RolePresetTemplate => Boolean(r));

  if (chosen.length === 0) {
    return {
      roleTitle: 'Personal Digital Supervisor',
      projects: [],
      weeklyQuotas: [],
      habits: [],
      timeBlocks: [],
    };
  }

  const titles = Array.from(
    new Set(
      chosen
        .filter((r) => r.id !== 'custom' || chosen.length === 1)
        .map((r) => r.roleTitle)
    )
  );

  const projects = dedupeById(chosen.flatMap((r) => r.projects));
  const weeklyQuotas = dedupeById(chosen.flatMap((r) => r.weeklyQuotas));
  const habits = dedupeById(chosen.flatMap((r) => r.habits));
  const timeBlocks = dedupeById(chosen.flatMap((r) => r.timeBlocks)).sort((a, b) =>
    a.start.localeCompare(b.start)
  );

  return {
    roleTitle: titles.join(' · '),
    projects,
    weeklyQuotas,
    habits,
    timeBlocks,
  };
}
