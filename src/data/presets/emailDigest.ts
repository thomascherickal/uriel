import type { GmailDigestItem } from '../../types';

const e = (
  id: string,
  from: string,
  subject: string,
  date: string,
  priority: GmailDigestItem['priority'],
  pillarTag: string,
  actionRequired: string
): GmailDigestItem => ({ id, from, subject, date, priority, pillarTag, actionRequired, handled: false });

export const DEFAULT_DAILY_EMAIL_DIGEST: GmailDigestItem[] = [
  // URGENT (5)
  e('mail-u-01', 'Billing Service <billing@cloud.example>', 'Action required: Update payment method for cloud workspace', '2026-12-02 09:00 UTC', 'urgent', 'Billing', 'Update card details before renewal deadline.'),
  e('mail-u-02', 'Security Alerts <security@auth.example>', 'New login verification code requested', '2026-12-02 08:45 UTC', 'urgent', 'Security', 'Confirm login attempt or rotate credentials.'),
  e('mail-u-03', 'CI Pipeline <ci@repo.example>', 'Security scanner flagged vulnerable dependency', '2026-12-02 08:15 UTC', 'urgent', 'Engineering', 'Patch dependency and re-run CI checks.'),
  e('mail-u-04', 'Client Operations <ops@client.example>', 'Contract deliverable sign-off due today', '2026-12-02 07:50 UTC', 'urgent', 'Deliverables', 'Review final checklist and reply with approval.'),
  e('mail-u-05', 'Publishing Desk <desk@publish.example>', 'Distribution policy update before release', '2026-12-01 18:00 UTC', 'urgent', 'Publishing', 'Verify store metadata complies with updated guidelines.'),
  // HIGH (8)
  e('mail-h-01', 'Editorial Team <editor@press.example>', 'Comment request for upcoming industry feature', '2026-12-02 06:30 UTC', 'high', 'Editorial', 'Draft concise expert quote before EOD.'),
  e('mail-h-02', 'Account Notice <notices@saas.example>', 'Workspace quota nearing monthly threshold', '2026-12-02 06:00 UTC', 'high', 'Operations', 'Review usage limits and clean unused resources.'),
  e('mail-h-03', 'Newsletter Analytics <stats@mail.example>', 'Issue #11 delivery & open-rate report', '2026-12-02 05:30 UTC', 'high', 'Publishing', 'Check deliverability and queue next issue CTA.'),
  e('mail-h-04', 'Newsletter Analytics <stats@mail.example>', 'Issue #10 audience engagement summary', '2026-12-01 14:00 UTC', 'high', 'Publishing', 'Review top-clicked links for topic planning.'),
  e('mail-h-05', 'Community Platform <alerts@community.example>', 'Your latest article is trending with readers', '2026-12-01 13:30 UTC', 'high', 'Marketing', 'Reply to top comments and share summary.'),
  e('mail-h-06', 'Professional Network <invites@network.example>', 'You have 1 new connection invitation', '2026-12-01 13:00 UTC', 'high', 'Networking', 'Review profile and accept or decline.'),
  e('mail-h-07', 'Engineering Peer <peer@dev.example>', 'Follow-up on architecture review notes', '2026-12-01 12:30 UTC', 'high', 'Engineering', 'Respond with proposed interface changes.'),
  e('mail-h-08', 'Membership Desk <members@network.example>', 'Annual membership renewal reminder', '2026-12-01 12:00 UTC', 'high', 'Account', 'Confirm renewal settings or downgrade plan.'),
  // NORMAL (17)
  e('mail-n-01', 'Engineering Group <groups@network.example>', 'Weekly discussion digest: Systems & AI', '2026-12-02 05:00 UTC', 'normal', 'Community', 'Scan top threads for research notes or archive.'),
  e('mail-n-02', 'Architecture Forum <groups@network.example>', 'Top conversations in Distributed Systems', '2026-12-01 11:30 UTC', 'normal', 'Community', 'Comment on 1–2 relevant discussions.'),
  e('mail-n-03', 'Social Insights <insights@network.example>', 'Weekly post impressions & reach summary', '2026-12-01 11:00 UTC', 'normal', 'Marketing', 'Review engagement metrics for next week.'),
  e('mail-n-04', 'Daily AI Briefing <digest@briefing.example>', 'Daily AI Briefing — Dec 2', '2026-12-02 04:30 UTC', 'normal', 'Research', 'Skim top headlines for weekly synthesis.'),
  e('mail-n-05', 'Daily AI Briefing <digest@briefing.example>', 'Daily AI Briefing — Dec 1', '2026-12-01 04:30 UTC', 'normal', 'Research', 'Skim headlines or archive.'),
  e('mail-n-06', 'Tech Digest <briefs@tech.example>', 'AI & ML Brief: Evaluation Pipelines', '2026-12-01 10:30 UTC', 'normal', 'Engineering', 'Note evaluation takeaways or archive.'),
  e('mail-n-07', 'Tech Digest <briefs@tech.example>', 'Deep Dive: Reliability in Local Inference', '2026-12-01 10:00 UTC', 'normal', 'Reading', 'Bookmark for weekend reading.'),
  e('mail-n-08', 'Tech Digest <briefs@tech.example>', 'Software Engineering Weekly Brief', '2026-12-01 09:30 UTC', 'normal', 'Engineering', 'Skim summary or archive.'),
  e('mail-n-09', 'Security Digest <briefs@sec.example>', 'Cybersecurity Advisory Roundup', '2026-12-01 09:00 UTC', 'normal', 'Security', 'Scan advisories relevant to stack.'),
  e('mail-n-10', 'Founder Digest <briefs@biz.example>', 'Product & Indie Business Brief', '2026-12-01 08:30 UTC', 'normal', 'Business', 'Skim founder notes or archive.'),
  e('mail-n-11', 'Hardware Brief <briefs@tech.example>', 'Local Hardware & Edge Benchmarks', '2026-12-01 08:00 UTC', 'normal', 'Tech News', 'Read later or archive.'),
  e('mail-n-12', 'Cloud Platform <news@cloud.example>', 'Developer credits & workshop announcement', '2026-12-01 07:30 UTC', 'normal', 'Cloud', 'Check for relevant credits or archive.'),
  e('mail-n-13', 'Daily Reading <hello@reading.example>', 'Daily summary pick #1', '2026-12-02 04:00 UTC', 'normal', 'Reading', 'Optional 2-minute summary.'),
  e('mail-n-14', 'Daily Reading <hello@reading.example>', 'Daily summary pick #2', '2026-12-01 04:00 UTC', 'normal', 'Reading', 'Optional reading note or archive.'),
  e('mail-n-15', 'Design Weekly <news@design.example>', 'Typography & minimalist UI patterns', '2026-12-01 07:00 UTC', 'normal', 'Design', 'Skim layout tips or archive.'),
  e('mail-n-16', 'Reflection Notes <notes@journal.example>', 'Evening reflection prompt', '2026-12-02 02:00 UTC', 'normal', 'Personal', 'Review during evening wind-down.'),
  e('mail-n-17', 'Community Org <hello@nonprofit.example>', 'Annual community fundraiser update', '2026-12-01 01:00 UTC', 'normal', 'Personal', 'Review or archive.'),
];
