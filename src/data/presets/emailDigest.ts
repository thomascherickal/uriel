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
  e('1a2356da625a546e', 'Google One', 'Fix payment now to keep using Gemini subscription', '2026-12-02 11:55 IST', 'urgent', 'Billing / AI', 'Update Google One payment method immediately to avoid Gemini interruption.'),
  e('1a2356d9c0733b1f', 'Google Play', 'Payment declined for Google One subscription', '2026-12-02 11:55 IST', 'urgent', 'Billing / AI', 'Resolve declined card on Google Play billing settings.'),
  e('1a235939f9ba4413', 'PayPal <service@intl.paypal.com>', 'Your PayPal verification code', '2026-12-02 12:36 IST', 'urgent', 'Security / PayPal', 'Verify this PayPal login attempt was yours or rotate password.'),
  e('1a2359b771d77e89', 'Google Play', 'Your Google Play Order Receipt from Dec 1', '2026-12-02 12:45 IST', 'urgent', 'Billing', 'Confirm receipt matches active subscription and file for records.'),
  e('1a2310f34d596234', 'Amazon.in <store-news@amazon.in>', 'An update on the Kindle eBook store', '2026-12-01 15:33 IST', 'urgent', 'Publishing', 'Review Kindle eBook store policy/distribution updates before release.'),
  // HIGH (8)
  e('1a2335dcbca30283', 'christopher@linkifi.co.uk', 'Expert comment for your piece on local AI', '2026-12-02 02:18 IST', 'high', 'Editorial / PR', 'Review expert quote pitch and decide whether to include in upcoming article.'),
  e('1a231e3a9fbd4c89', 'Big Desk Energy', 'Account suspended', '2026-12-01 19:25 IST', 'high', 'Account Alert', 'Verify whether newsletter/account alert requires action or is a marketing hook.'),
  e('1a23551012d4d7ca', 'The Singularity Point', 'The Singularity Point - No. 11 - 2 Dec', '2026-12-02 11:23 IST', 'high', 'Newsletter', 'Verify Issue #11 deliverability and engagement metrics.'),
  e('1a23051f208e934c', 'The Singularity Point', 'The Singularity Point - No. 10 - 1 Dec', '2026-12-01 12:06 IST', 'high', 'Newsletter', 'Check Issue #10 open rates and queue next CTA.'),
  e('1a2321f3fcfb4bb7', 'HackerNoon', 'Your Story is Trending on HackerNoon', '2026-12-01 20:30 IST', 'high', 'Publishing', 'Reply to top comments and share trending link across social channels.'),
  e('1a231dbb358d6444', 'LinkedIn', 'You have 1 new invitation', '2026-12-01 19:16 IST', 'high', 'Networking', 'Review and accept/decline pending LinkedIn connection request.'),
  e('1a231b370686d21b', 'LinkedIn', 'Someone at Claude Code you may know', '2026-12-01 18:32 IST', 'high', 'Networking', 'Review engineering contact suggestion in AI tooling space.'),
  e('1a23449437b8a05b', 'LinkedIn Premium', 'Thanks for being a valued Member', '2026-12-02 06:35 IST', 'high', 'Career', 'Check LinkedIn Premium billing/benefits status.'),
  // NORMAL (17)
  e('1a2359031daab826', 'LinkedIn Groups', 'Don’t miss conversations in Big Data & AI', '2026-12-02 12:32 IST', 'normal', 'Community', 'Scan top thread for article ideas or archive.'),
  e('1a23069d8c4aecae', 'LinkedIn Groups', 'Don’t miss conversations in AI Engineering', '2026-12-01 12:32 IST', 'normal', 'Community', 'Comment on 1–2 relevant AI Engineering posts.'),
  e('1a2303cbd16f342f', 'LinkedIn Notifications', 'Your posts got 40 impressions — AI Engineering', '2026-12-01 11:43 IST', 'normal', 'Marketing', 'Review post performance and plan follow-up post.'),
  e('1a235044c8a8139b', 'Digest <digest@usedigest.com>', 'Daily Dose of AI, Dec 2', '2026-12-02 10:00 IST', 'normal', 'AI Briefing', 'Skim top Dec 2 AI headlines for newsletter curation.'),
  e('1a22fddf3d9d688b', 'Digest <digest@usedigest.com>', 'Daily Dose of AI, Dec 1', '2026-12-01 10:00 IST', 'normal', 'AI Briefing', 'Skim Dec 1 AI headlines or archive.'),
  e('1a2321f25ae4aac0', 'HackerNoon', 'AI & ML Tech Brief: Scoring Document Pipelines', '2026-12-01 20:30 IST', 'normal', 'AI / RAG', 'Check document scoring takeaways for RAG architecture.'),
  e('1a23257f078135cf', 'HackerNoon', 'Why Is AI Alignment So Difficult?', '2026-12-01 21:32 IST', 'normal', 'AI Reading', 'Bookmark for weekend reading or archive.'),
  e('1a2328ec8f4c50f3', 'HackerNoon', 'Software Engineering Tech Brief', '2026-12-01 22:32 IST', 'normal', 'Engineering', 'Skim software engineering digest.'),
  e('1a231e8837ae4a37', 'HackerNoon', 'Cybersecurity Tech Brief', '2026-12-01 19:30 IST', 'normal', 'Security', 'Scan security advisories or archive.'),
  e('1a2317b2fbcd0392', 'HackerNoon', 'Business Tech Brief', '2026-12-01 17:31 IST', 'normal', 'Business', 'Skim founder/product notes or archive.'),
  e('1a231b1d9c388689', 'HackerNoon', 'HackerNoon Tech Brief: Photography & Devices', '2026-12-01 18:30 IST', 'normal', 'Tech News', 'Read later or archive.'),
  e('1a232c415a409121', 'HackerNoon', 'Web3 Tech Brief: 500 Blog Posts', '2026-12-01 23:30 IST', 'normal', 'Tech News', 'Archive if not relevant to current sprint.'),
  e('1a22fc595b8cd303', 'Google Cloud', 'Final call: Supercharge your AI skills', '2026-12-01 09:33 IST', 'normal', 'Cloud / AI', 'Check for relevant cloud/AI credits or archive.'),
  e('1a234f5efc751a2f', 'Deepstash Daily', 'Today’s pick: You Are a Badass', '2026-12-02 09:44 IST', 'normal', 'Reading', 'Optional 2-minute daily summary.'),
  e('1a22fcdd2388b7ec', 'Deepstash Daily', 'Today’s pick: The Symposium', '2026-12-01 09:42 IST', 'normal', 'Reading', 'Optional reading note or archive.'),
  e('1a2347ba6fe87eda', 'Ignatian Discernment Institute', 'Before this day ends…', '2026-12-02 07:30 IST', 'normal', 'Personal', 'Read during evening wind-down or archive.'),
  e('1a22f1e9c568a915', 'Ignatian Discernment Institute', 'On Giving Tuesday, please help us finish strong', '2026-12-01 06:31 IST', 'normal', 'Personal', 'Review Giving Tuesday appeal or archive.'),
];
