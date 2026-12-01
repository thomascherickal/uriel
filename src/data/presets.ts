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
      isDefault: false,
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
    paypalConfig: {
      paymentLink: 'https://www.paypal.com/paypalme/digital-supervisor-pro',
      monthlyPriceUsd: 19,
      annualPriceUsd: 149,
      merchantLabel: 'Digital Supervisor Pro (PayPal Checkout)',
    },
  };
}

export interface RolePresetTemplate {
  id: PresetId;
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
  {
    id: 'custom',
    label: 'Blank Custom Canvas',
    tagline: 'Start from zero and tailor every milestone, habit, and MCP tool',
    roleTitle: 'Personal Digital Supervisor',
    projects: [],
    weeklyQuotas: [],
    habits: [],
    timeBlocks: [],
  },
];
