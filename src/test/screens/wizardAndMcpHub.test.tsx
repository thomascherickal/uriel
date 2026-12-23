import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { McpConnector } from '../../types';
import { createThomasDefaultState } from '../../data/presets';
import { SetupWizard } from '../../components/SetupWizard';
import { McpHub } from '../../components/McpHub';

const base = createThomasDefaultState();
const preset = (label: RegExp, pressed = false) => Array.from(document.querySelectorAll(`.grid-3 button[aria-pressed="${pressed}"]`)).find((b) => label.test(b.textContent ?? '')) as HTMLElement;
const next = () => fireEvent.click(screen.getByRole('button', { name: /Next Phase/ }));

describe('SetupWizard', () => {
  it('walks every phase from a blank timezone and finishes as custom', () => {
    const aiProviders = base.aiProviders.map((a, i) => ({ ...a, isDefault: i === 0, permissionGranted: i === 0 }));
    const state = { ...base, aiProviders, sleepTimer: undefined, profile: { ...base.profile, timezone: '', selectedPresetIds: [] } };
    const onApply = vi.fn(); const onFinish = vi.fn();
    render(<SetupWizard state={state} onApplyWizard={onApply} onFinish={onFinish} />);
    fireEvent.change(screen.getByText('Timezone').nextElementSibling!, { target: { value: '' } });
    fireEvent.click(preset(/Blank Custom Canvas/));
    const other = preset(/^(?!Blank)/);
    fireEvent.click(other);
    expect(other).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(other);
    expect(other).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(other);
    fireEvent.click(screen.getByRole('button', { name: 'Clear All' }));
    fireEvent.change(screen.getByText('Timezone').nextElementSibling!, { target: { value: '' } });
    for (let i = 0; i < 5; i++) next();
    expect(screen.getByRole('note').textContent).toMatch(/never with a Claude, ChatGPT or Gemini subscription/);
    fireEvent.change(screen.getByLabelText('ChatGPT API key'), { target: { value: 'sk-mine-1' } });
    const persona = document.querySelector('select')!;
    fireEvent.change(persona, { target: { value: persona.options[persona.options.length - 1].value } });
    fireEvent.click(screen.getByRole('button', { name: /Generate My Uriel/ }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ profile: expect.objectContaining({ presetId: 'custom', setupCompleted: true }) }));
    expect(onApply.mock.calls[0][0].profile.timezone).not.toBe('');
    const chat = onApply.mock.calls[0][0].aiProviders.find((a: { id: string }) => a.id === 'chatgpt');
    expect(chat).toMatchObject({ apiKey: 'sk-mine-1', permissionGranted: true, isDefault: true });
    expect(onFinish).toHaveBeenCalled();
  });
});

function HubHost({ initial }: { initial: McpConnector[] }) {
  const [connectors, setConnectors] = useState(initial);
  const providers = base.aiProviders.map((a) => (a.id === 'claude' ? { ...a, isDefault: true, permissionGranted: true } : a));
  return <McpHub connectors={connectors} aiProviders={providers} onChange={setConnectors} />;
}

describe('McpHub', () => {
  it('renders with no connectors at all', () => {
    render(<McpHub connectors={[]} onChange={vi.fn()} />);
    expect(screen.getByText(/0 Tools Registered/)).toBeInTheDocument();
  });

  it('toggles AI service products and a connector, and survives a vanished selection', () => {
    const { rerender } = render(<HubHost initial={base.mcpConnectors} />);
    const service = screen.getAllByRole('button').find((b) => /Products (Enabled|Paused)/.test(b.textContent ?? ''))!;
    const before = service.textContent;
    fireEvent.click(service);
    expect(service.textContent).not.toBe(before);
    const toggle = screen.getAllByRole('button').find((b) => /^\s*(Active|Off)\s*$/.test(b.textContent ?? ''))!;
    const was = toggle.textContent;
    fireEvent.click(toggle);
    expect(toggle.textContent).not.toBe(was);
    rerender(<McpHub connectors={base.mcpConnectors.slice(1)} onChange={vi.fn()} />);
    expect(screen.getByText(new RegExp(`${base.mcpConnectors.length - 1} Tools Registered`))).toBeInTheDocument();
  });
});
