import type { DailyHabit, GmailDigestItem, TimeBlock } from '../../types';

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

export const THOMAS_DAILY_HABITS: DailyHabit[] = [
  { id: 'hab-skips', label: 'Jump Rope — 600 Skips (4 × 150)', category: 'fitness', targetValue: 600, currentValue: 150, unit: 'skips', segments: 4, notes: '4 micro-sessions spaced across the day.' },
  { id: 'hab-muscle', label: '4:00 PM Muscle-Building Exercise App', category: 'fitness', targetValue: 1, currentValue: 0, unit: 'session', blockedTime: '16:00', durationMinutes: 45, notes: 'Hard-locked daily calendar block at 4:00 PM.' },
  { id: 'hab-violin', label: 'Focused Violin Practice', category: 'craft', targetValue: 120, currentValue: 0, unit: 'mins', durationMinutes: 120, notes: '2 full hours daily: 25m scales, 35m etudes, 60m repertoire.' },
  { id: 'hab-gmail', label: 'Important Gmail Triage', category: 'comms', targetValue: 1, currentValue: 0, unit: 'digest', notes: 'Zero-inbox sweep of critical publishing & GitHub messages.' },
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
