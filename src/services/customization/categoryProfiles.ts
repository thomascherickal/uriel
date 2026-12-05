import type { AccentPalette, EnabledModules, LayoutDensity, WorkspaceLabels } from '../../types';
import type { PresetCategory } from '../../data/presets/types';

export interface CategoryProfile {
  accentPalette: AccentPalette;
  layoutDensity: LayoutDensity;
  breakMinutes: number;
  labels: WorkspaceLabels;
  inboxKeywords: string[];
  toneHint: string;
  modules?: Partial<EnabledModules>;
}

const mk = (
  accentPalette: AccentPalette,
  layoutDensity: LayoutDensity,
  breakMinutes: number,
  labels: [string, string, string, string, string, string],
  inboxKeywords: string[],
  toneHint: string,
  modules?: Partial<EnabledModules>,
): CategoryProfile => ({
  accentPalette, layoutDensity, breakMinutes,
  labels: {
    commandTitle: labels[0], projectsLabel: labels[1], quotasLabel: labels[2],
    habitsLabel: labels[3], reviewLabel: labels[4], inboxLabel: labels[5],
  },
  inboxKeywords, toneHint, modules,
});

export const CATEGORY_PROFILES: Record<PresetCategory, CategoryProfile> = {
  'Creators & Media': mk('rose', 'spacious', 10, ['Creator Studio Deck', 'Flagship Releases', 'Publishing Quotas', 'Craft & Studio Rituals', 'Saturday Editorial Review', 'Sponsor & Press Inbox'], ['sponsor', 'publish', 'edit', 'rights'], 'Protect deep creative flow and consistent shipping cadence.'),
  'Engineering & Security': mk('cobalt', 'compact', 10, ['Engineering Command Deck', 'Active Systems & Builds', 'Weekly Ship Quotas', 'Code & Security Rituals', 'Saturday Architecture Audit', 'Incident & PR Inbox'], ['outage', 'cve', 'prod', 'pr'], 'Prioritize high-leverage architecture, zero-regression releases, and security rigor.'),
  'C-Suite & Leadership': mk('brass', 'comfortable', 10, ['Executive Briefing Deck', 'Strategic Initiatives', 'Leadership Cadence', 'Executive Operating Rituals', 'Saturday Board Review', 'Board & Exec Inbox'], ['board', 'investor', 'escalation', 'forecast'], 'Synthesize strategic leverage, org alignment, and high-stakes decisions.'),
  'Consulting & Freelance': mk('amber', 'compact', 10, ['Advisory Practice Deck', 'Active Client Engagements', 'Billable Output Quotas', 'Delivery & Pipeline Habits', 'Saturday Practice Review', 'Client & Deal Inbox'], ['proposal', 'retainer', 'sow', 'invoice'], 'Guard billable velocity, client trust, and repeatable pipeline.'),
  'Academia & Students': mk('violet', 'comfortable', 15, ['Scholar Research Desk', 'Theses & Research Papers', 'Weekly Study Quotas', 'Reading & Study Rituals', 'Saturday Scholar Review', 'Advisor & Journal Inbox'], ['peer-review', 'grant', 'deadline', 'advisor'], 'Sustain rigorous scholarship, deep comprehension, and steady milestone writing.'),
  'General': mk('brass', 'comfortable', 10, ['Personal Command Deck', 'Core Life Projects', 'Weekly Output Goals', 'Daily Personal Rituals', 'Saturday Life Review', 'Priority Mail Digest'], ['urgent', 'bill', 'appointment', 'family'], 'Balance focused progress with sustainable daily calm.'),
  'Healthcare & Wellness': mk('emerald', 'spacious', 15, ['Clinical Care Deck', 'Patient & Care Programs', 'Weekly Clinical Quotas', 'Care & Recovery Rituals', 'Saturday Clinical Audit', 'Patient & Lab Inbox'], ['patient', 'lab', 'triage', 'chart'], 'Protect clinical precision, patient safety, and clinician recovery.', { mcpHub: false }),
  'Finance & Investing': mk('cobalt', 'compact', 5, ['Capital & Risk Desk', 'Portfolio Mandates', 'Research & Deal Quotas', 'Market & Risk Rituals', 'Saturday Portfolio Review', 'IC & Market Inbox'], ['ic-memo', 'filing', 'risk', 'term-sheet'], 'Enforce analytical discipline, downside protection, and thesis clarity.'),
  'Musicians': mk('violet', 'spacious', 15, ['Rehearsal & Stage Deck', 'Repertoire & Releases', 'Weekly Practice Quotas', 'Technique & Ear Rituals', 'Saturday Rehearsal Review', 'Booking & Label Inbox'], ['gig', 'rehearsal', 'score', 'master'], 'Honor acoustic mastery, deliberate slow practice, and injury-free stamina.', { mcpHub: false }),
  'Operations & Makers': mk('amber', 'compact', 10, ['Operations Floor Deck', 'Production Programs', 'Weekly Build Quotas', 'Floor & QA Rituals', 'Saturday Ops Audit', 'Vendor & Floor Inbox'], ['supplier', 'shipment', 'qa', 'bom'], 'Eliminate bottlenecks, tighten tolerances, and protect physical quality.'),
  'Sales & Revenue': mk('crimson', 'compact', 5, ['Revenue War Room', 'Active Pipeline Deals', 'Weekly Revenue Quotas', 'Prospecting & CRM Rituals', 'Saturday Forecast Audit', 'Deal & Prospect Inbox'], ['rfp', 'contract', 'security-review', 'renewal'], 'Drive pipeline velocity, executive multi-threading, and forecast accuracy.'),
  'Marketing & Brand': mk('rose', 'comfortable', 10, ['Campaign Command Deck', 'Active Launches & Campaigns', 'Weekly Growth Quotas', 'Creative & Funnel Rituals', 'Saturday Growth Review', 'Press & Partner Inbox'], ['launch', 'press', 'campaign', 'conversion'], 'Align positioning, creative resonance, and measurable demand generation.'),
  'Design & Visual Arts': mk('rose', 'spacious', 15, ['Design Atelier Deck', 'Active Design Systems', 'Weekly Critique Quotas', 'Visual Craft Rituals', 'Saturday Portfolio Review', 'Critique & Client Inbox'], ['figma', 'critique', 'handoff', 'brief'], 'Elevate visual craft, typography, and usability with uninterrupted studio time.'),
  'Product & Project Mgmt': mk('cobalt', 'compact', 10, ['Roadmap Command Deck', 'Flagship Product Launches', 'Weekly Delivery Quotas', 'Discovery & Sync Rituals', 'Saturday Sprint Review', 'Stakeholder & Launch Inbox'], ['blocker', 'launch', 'spec', 'milestone'], 'Unblock cross-functional teams, sharpen scope, and hit launch dates.'),
  'Science & Biotech': mk('emerald', 'comfortable', 15, ['Lab & Discovery Console', 'Active Experiments & Trials', 'Weekly Lab Quotas', 'Protocol & Bench Rituals', 'Saturday Lab Notebook Audit', 'PI & Regulatory Inbox'], ['protocol', 'assay', 'irb', 'manuscript'], 'Maintain experimental reproducibility, regulatory rigor, and hypothesis clarity.'),
  'Education & Coaching': mk('emerald', 'spacious', 15, ['Educator & Cohort Desk', 'Curriculum & Cohorts', 'Weekly Teaching Quotas', 'Prep & Mentoring Rituals', 'Saturday Cohort Review', 'Student & Parent Inbox'], ['student', 'grading', 'cohort', 'session'], 'Empower learner breakthroughs with clear lesson design and calm presence.', { mcpHub: false }),
  'Sports & Performance': mk('crimson', 'comfortable', 15, ['Performance Training Deck', 'Season & Race Blocks', 'Weekly Training Volume', 'Strength & Recovery Rituals', 'Saturday Performance Audit', 'Coach & Race Inbox'], ['race', 'coach', 'physio', 'split'], 'Balance progressive overload, technical sharpness, and sleep recovery.', { mcpHub: false }),
  'Trades & Field Craft': mk('amber', 'compact', 10, ['Jobsite Command Deck', 'Active Builds & Jobs', 'Weekly Jobsite Quotas', 'Safety & Tool Rituals', 'Saturday Jobsite Audit', 'Permit & Client Inbox'], ['permit', 'inspection', 'estimate', 'parts'], 'Deliver safe, code-compliant craftsmanship on schedule and on budget.', { mcpHub: false }),
  'Aviation, Marine & Logistics': mk('slate', 'compact', 10, ['Dispatch & Flight Deck', 'Active Routes & Fleets', 'Weekly Dispatch Quotas', 'Checklist & Safety Rituals', 'Saturday Safety Audit', 'Dispatch & Customs Inbox'], ['notam', 'customs', 'clearance', 'manifest'], 'Enforce zero-defect checklists, regulatory compliance, and schedule precision.'),
  'Hospitality, Culinary & Travel': mk('amber', 'spacious', 10, ['Guest & Service Deck', 'Events & Service Menus', 'Weekly Service Quotas', 'Prep & Guest Rituals', 'Saturday Hospitality Review', 'Guest & Vendor Inbox'], ['vip', 'reservation', 'menu', 'vendor'], 'Deliver memorable guest warmth with calm back-of-house preparation.', { mcpHub: false }),
  'Legal': mk('slate', 'compact', 10, ['Legal Docket Overview', 'Active Matters & Filings', 'Weekly Matter Quotas', 'Docket & Drafting Rituals', 'Saturday Matter Audit', 'Court & Client Inbox'], ['court', 'filing', 'statute', 'redline'], 'Protect client privilege, statutory deadlines, and airtight legal precision.'),
  'Freelance': mk('amber', 'comfortable', 10, ['Freelance Studio Deck', 'Active Client Sprints', 'Weekly Billable Quotas', 'Billable & Admin Rituals', 'Saturday Retainer Audit', 'Client & Invoice Inbox'], ['invoice', 'retainer', 'scope', 'milestone'], 'Protect deep billable hours, clean scope boundaries, and steady cashflow.'),
  'Consultant': mk('cobalt', 'compact', 10, ['Advisory Command Deck', 'Client Transformations', 'Weekly Deliverable Quotas', 'Diagnostic & Sync Rituals', 'Saturday Engagement Audit', 'Sponsor & SteerCo Inbox'], ['steerco', 'diagnostic', 'deliverable', 'sow'], 'Structure ambiguous problems into executive-ready recommendations and impact.'),
  'Nonprofit & Civic Impact': mk('emerald', 'spacious', 15, ['Mission Impact Deck', 'Community & Grant Programs', 'Weekly Impact Quotas', 'Stewardship & Field Rituals', 'Saturday Mission Review', 'Donor & Coalition Inbox'], ['grant', 'donor', 'coalition', 'impact'], 'Maximize community dignity, grant stewardship, and sustainable advocacy.'),
  'HR, Recruiting & People Ops': mk('violet', 'comfortable', 10, ['People & Talent Deck', 'Hiring & Org Programs', 'Weekly Recruiting Quotas', 'Pipeline & Culture Rituals', 'Saturday People Review', 'Candidate & HR Inbox'], ['offer', 'candidate', 'calibration', 'onboarding'], 'Build high-trust teams with fast candidate care and fair org systems.'),
};
