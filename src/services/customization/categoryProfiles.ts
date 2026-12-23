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
  'Leadership & People': mk('brass', 'comfortable', 10, ['Leadership Briefing Deck', 'Strategic Initiatives & Teams', 'Leadership Cadence', 'Operating & People Rituals', 'Saturday Leadership Review', 'Board, Exec & Talent Inbox'], ['board', 'investor', 'candidate', 'offer'], 'Synthesize strategic leverage, org alignment, fair people systems and high-stakes decisions.'),
  'Consultant': mk('cobalt', 'compact', 10, ['Advisory Command Deck', 'Client Transformations', 'Weekly Deliverable Quotas', 'Diagnostic & Sync Rituals', 'Saturday Engagement Audit', 'Sponsor & SteerCo Inbox'], ['steerco', 'diagnostic', 'deliverable', 'sow'], 'Structure ambiguous problems into executive-ready recommendations and impact.'),
  'Freelance': mk('amber', 'comfortable', 10, ['Freelance Studio Deck', 'Active Client Sprints', 'Weekly Billable Quotas', 'Billable & Admin Rituals', 'Saturday Retainer Audit', 'Client & Invoice Inbox'], ['invoice', 'retainer', 'scope', 'milestone'], 'Protect deep billable hours, clean scope boundaries, and steady cashflow.'),
  'Academia & Students': mk('violet', 'comfortable', 15, ['Scholar Research Desk', 'Theses & Research Papers', 'Weekly Study Quotas', 'Reading & Study Rituals', 'Saturday Scholar Review', 'Advisor & Journal Inbox'], ['peer-review', 'grant', 'deadline', 'advisor'], 'Sustain rigorous scholarship, deep comprehension, and steady milestone writing.'),
  'Musicians': mk('violet', 'spacious', 15, ['Rehearsal & Stage Deck', 'Repertoire & Releases', 'Weekly Practice Quotas', 'Technique & Ear Rituals', 'Saturday Rehearsal Review', 'Booking & Label Inbox'], ['gig', 'rehearsal', 'score', 'master'], 'Honor acoustic mastery, deliberate slow practice, and injury-free stamina.', { mcpHub: false }),
  'Design & Visual Arts': mk('rose', 'spacious', 15, ['Design Atelier Deck', 'Active Design Systems', 'Weekly Critique Quotas', 'Visual Craft Rituals', 'Saturday Portfolio Review', 'Critique & Client Inbox'], ['figma', 'critique', 'handoff', 'brief'], 'Elevate visual craft, typography, and usability with uninterrupted studio time.'),
  'Product & Project Mgmt': mk('cobalt', 'compact', 10, ['Roadmap Command Deck', 'Flagship Product Launches', 'Weekly Delivery Quotas', 'Discovery & Sync Rituals', 'Saturday Sprint Review', 'Stakeholder & Launch Inbox'], ['blocker', 'launch', 'spec', 'milestone'], 'Unblock cross-functional teams, sharpen scope, and hit launch dates.'),
  'Sports & Performance': mk('crimson', 'comfortable', 15, ['Performance Training Deck', 'Season & Race Blocks', 'Weekly Training Volume', 'Strength & Recovery Rituals', 'Saturday Performance Audit', 'Coach & Race Inbox'], ['race', 'coach', 'physio', 'split'], 'Balance progressive overload, technical sharpness, and sleep recovery.', { mcpHub: false }),
};

/** Used when no role is chosen (a blank start): a neutral look with general-purpose labels. */
export const GENERAL_PROFILE: CategoryProfile = mk('brass', 'comfortable', 10, ['Personal Command Deck', 'Core Life Projects', 'Weekly Output Goals', 'Daily Personal Rituals', 'Saturday Life Review', 'Priority Mail Digest'], ['urgent', 'bill', 'appointment', 'family'], 'Balance focused progress with sustainable daily calm.');
