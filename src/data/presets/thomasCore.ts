import type { AnchorProject, WeeklyQuota } from '../../types';

export const THOMAS_PROJECTS: AnchorProject[] = [
  {
    id: 'proj-book',
    name: 'Book Manuscript, Editing & Launch',
    category: 'book',
    deadline: '2026-12-31',
    progressPct: 48,
    currentMetricLabel: '100 pages drafted · Editing & Marketing 0%',
    statusNote: '30 days to Dec 31. Lock editing by Dec 16 so launch marketing & ARC reviews have a clean 14-day runway.',
    milestones: [
      { id: 'bk-1', title: 'Developmental & structural edit pass on all 100 pages', dueDate: '2026-12-08', done: false, priority: 'critical', sourceNote: 'Lock structure before copyediting.' },
      { id: 'bk-2', title: 'Line edit, proofread, and lock metadata (blurb, BISAC, bio)', dueDate: '2026-12-14', done: false, priority: 'critical', sourceNote: 'Align KDP/IngramSpark metadata identically.' },
      { id: 'bk-3', title: 'Recruit 20–30 ARC readers & send advance digital proofs', dueDate: '2026-12-16', done: false, priority: 'high', sourceNote: 'Target 10+ launch-month reviews.' },
      { id: 'bk-4', title: 'Format interior PDF/EPUB, verify print proof & upload pre-order', dueDate: '2026-12-21', done: false, priority: 'high' },
      { id: 'bk-5', title: 'Create Canva 3D mockups, pitch 3 podcasts & schedule launch emails', dueDate: '2026-12-26', done: false, priority: 'high' },
      { id: 'bk-6', title: 'Launch Day blast (Newsletter, LinkedIn, HackerNoon, ARC reminder)', dueDate: '2026-12-31', done: false, priority: 'critical' },
    ],
  },
  {
    id: 'proj-sentinel-rag',
    name: 'Sentinel-RAG (Python Production RAG)',
    category: 'engineering',
    deadline: '2026-12-15',
    progressPct: 35,
    currentMetricLabel: '14 days remaining · Guardrails & Evals Sprint',
    statusNote: 'Hard deadline Dec 15. Ingestion + Hybrid BM25/Vector + Input/Output Sentinel Guardrails + RAGAS CI gate.',
    milestones: [
      { id: 'sr-1', title: 'Dual-index hybrid retrieval (BM25 + Dense Vector + RRF) with RBAC filters', dueDate: '2026-12-04', done: false, priority: 'critical', sourceNote: 'Prevents cross-tenant leaks and boosts recall.' },
      { id: 'sr-2', title: 'Two-stage Cross-Encoder reranking (top-50 -> top-5 context precision)', dueDate: '2026-12-06', done: false, priority: 'high' },
      { id: 'sr-3', title: 'Input/Output Sentinel: PII redaction, injection shield & hallucination fallback', dueDate: '2026-12-09', done: false, priority: 'critical' },
      { id: 'sr-4', title: 'Async FastAPI serving layer + structlog JSON + OpenTelemetry traces', dueDate: '2026-12-12', done: false, priority: 'high' },
      { id: 'sr-5', title: '100-sample golden dataset + RAGAS CI/CD gate (>= 0.85) & Docker release', dueDate: '2026-12-15', done: false, priority: 'critical' },
    ],
  },
  {
    id: 'proj-rust-us',
    name: 'Rust Systems Developer (Remote US Track)',
    category: 'career',
    deadline: '2027-03-31',
    progressPct: 28,
    currentMetricLabel: 'Portfolio & Async Tokio Systems Track',
    statusNote: 'US remote benchmarks (Cloudflare, AWS, Datadog, Fastly, Helius, Parity): Tokio async networking, concurrency & FFI.',
    milestones: [
      { id: 'rs-1', title: 'Master lifetimes, smart pointers (Arc/Mutex/RwLock) & zero-copy parsing', dueDate: '2026-12-18', done: false, priority: 'high' },
      { id: 'rs-2', title: 'Ship Portfolio #1: Multi-threaded Tokio TCP Proxy / Mini Load Balancer', dueDate: '2027-01-15', done: false, priority: 'critical', sourceNote: 'Raw TCP streams + backpressure under load.' },
      { id: 'rs-3', title: 'Ship Portfolio #2: Concurrent In-Memory KV Store (RESP + custom locking)', dueDate: '2027-02-15', done: false, priority: 'high' },
      { id: 'rs-4', title: 'US Remote EOR/Contractor outreach (Deel/Remote) + 10 targeted Rust apps/wk', dueDate: '2027-03-31', done: false, priority: 'medium' },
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
