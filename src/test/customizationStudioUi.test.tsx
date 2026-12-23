import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { applyPresetCustomization, createBlankSupervisorState, ROLE_PRESETS } from '../data/presets';
import { CustomizationStudio } from '../components/customization/CustomizationStudio';
import { OverviewSingleCard } from '../components/explorer/OverviewSingleCard';
import { SaturdayReport } from '../components/SaturdayReport';
import { InboxView } from '../components/views/InboxView';
import { AiAssistantDrawer } from '../components/assistant/AiAssistantDrawer';
import { resolveWorkspaceCustomization } from '../services/customization';

const has = (text: string) => (name: string) => name.includes(text);
const labelsOf = (id: string) => ROLE_PRESETS.find((r) => r.id === id)!.appCustomization.workspace;

const LiveHarness: React.FC = () => {
  const [state, setState] = useState(() => applyPresetCustomization(createBlankSupervisorState(), ['cybersecurity-vciso-consultant']));
  const custom = resolveWorkspaceCustomization(state);
  return (
    <div>
      <CustomizationStudio state={state} onChangeState={setState} />
      <OverviewSingleCard state={state} onSelectTarget={vi.fn()} onAskAi={vi.fn()} />
      <SaturdayReport state={state} onAddReview={vi.fn()} />
      <InboxView email={state.profile.email} items={state.gmailDigest} title={custom.labels.inboxLabel} priorityKeywords={custom.inboxPriorityKeywords} onToggleHandled={vi.fn()} onAdd={vi.fn()} />
      <AiAssistantDrawer state={state} activeLabel={custom.labels.commandTitle} onClose={vi.fn()} />
    </div>
  );
};

describe('Role Customization Studio UI & Live App Reflection', () => {
  it('renders role-customized views, edits every setting live across all tabs, and resets to role defaults', async () => {
    const user = userEvent.setup();
    render(<LiveHarness />);

    // Initial vCISO role customizations reflected live across Overview, Saturday, Inbox, and AI Drawer
    const first = labelsOf('cybersecurity-vciso-consultant');
    expect(screen.getByRole('heading', { name: has(first.labels.commandTitle) })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: has(first.labels.reviewLabel) })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: has(first.labels.inboxLabel) })).toBeInTheDocument();
    expect(screen.getAllByText(first.inboxPriorityKeywords[0]).length).toBeGreaterThan(0);

    // Switch role via filter & dropdown to Freelance Full-Stack Developer
    await user.type(screen.getByLabelText(/Filter 200 Role Presets/i), 'Freelance Full-Stack');
    await user.selectOptions(screen.getByLabelText(/Apply Role Preset/i), 'freelance-full-stack-developer');
    expect(screen.getByRole('heading', { name: has(labelsOf('freelance-full-stack-developer').labels.commandTitle) })).toBeInTheDocument();

    // Tab 1: Theme & Labels live edits
    await user.selectOptions(screen.getByLabelText(/Theme Mode/i), 'light');
    await user.click(screen.getByRole('button', { name: /^violet$/i }));
    await user.click(screen.getByRole('button', { name: /^spacious$/i }));
    const titleInput = screen.getByLabelText(/Command Overview Title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'My Bespoke Studio');
    expect(screen.getByRole('heading', { name: /My Bespoke Studio/i })).toBeInTheDocument();

    // Tab 2: KPIs & Quick Actions live edits
    await user.click(screen.getByRole('tab', { name: /KPIs & Quick Actions/i }));
    await user.type(screen.getByPlaceholderText(/New KPI label/i), 'Net Retainer Margin');
    await user.click(screen.getByRole('button', { name: /Add KPI/i }));
    expect(screen.getByText('Net Retainer Margin')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Remove KPI Net Retainer Margin/i }));
    expect(screen.queryByText('Net Retainer Margin')).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/New quick action label/i), 'Send Weekly Invoice');
    await user.click(screen.getByRole('button', { name: /Add Action/i }));
    expect(screen.getByRole('button', { name: /^Send Weekly Invoice$/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Remove quick action Send Weekly Invoice/i }));

    // Tab 3: AI, Pillars & Modules live edits
    await user.click(screen.getByRole('tab', { name: /AI, Pillars & Modules/i }));
    const kwInput = screen.getByLabelText(/Inbox Priority Signal Keywords/i);
    fireEvent.change(kwInput, { target: { value: 'stripe, retainer, deploy' } });
    expect(screen.getByText('stripe')).toBeInTheDocument();
    await user.click(screen.getByLabelText(/MCP Connectors Hub/i));
    await user.click(screen.getByLabelText(/Systems \/ Craft Track/i));

    // Reset back to role defaults
    await user.click(screen.getByRole('button', { name: /Reset to Role Defaults/i }));
    expect(screen.getByRole('heading', { name: has(labelsOf('freelance-full-stack-developer').labels.commandTitle) })).toBeInTheDocument();
    expect(screen.queryByText('stripe')).not.toBeInTheDocument();
  });
});
