import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../data/presets';
import { VaultReloadModal } from '../components/VaultReloadModal';
import { ScreenPersistenceBar } from '../components/ScreenPersistenceBar';
import { SetupWizard } from '../components/SetupWizard';
import { AiHub } from '../components/AiHub';
import { McpHub } from '../components/McpHub';

describe('Core UI Components', () => {
  it('handles VaultReloadModal and ScreenPersistenceBar actions', async () => {
    const user = userEvent.setup();
    const onStore = vi.fn();
    render(
      <VaultReloadModal
        ownerEmail="owner@uriel.local" hasStoreVaultFile={true} hasIndexedDbSnapshot={true}
        savedAt="2026-12-01T16:00:00.000Z" busy={false} error={null}
        onApproveStoreVault={onStore} onApproveIndexedDb={vi.fn()} onApproveDiskFile={vi.fn()} onDeclineStartFresh={vi.fn()}
      />
    );
    await user.click(screen.getByRole('button', { name: /Decrypt & Reload store\/vault\.dsv/i }));
    expect(onStore).toHaveBeenCalledTimes(1);

    const onSave = vi.fn();
    render(
      <ScreenPersistenceBar
        screenKey="command" screenLabel="Command Center" lastSavedAt={null} statusMessage={null}
        onSaveSlice={onSave} onLoadSlice={vi.fn()} onResetSlice={vi.fn()} onExportDiskVault={vi.fn()} onImportDiskVault={vi.fn()}
      />
    );
    await user.click(screen.getByRole('button', { name: /Save Screen/i }));
    expect(onSave).toHaveBeenCalledWith('command');
  });

  it('supports multi-role SetupWizard, Claude+Gemini AiHub, and 32-tool McpHub', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    render(<SetupWizard state={state} onApplyWizard={vi.fn()} onFinish={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /Chief Technology Officer \(CTO\)/i }));
    await user.click(screen.getByRole('button', { name: /CAIO/i }));
    expect(screen.getByText(/3 Selected/i)).toBeInTheDocument();

    render(<AiHub state={state} onChangeProviders={vi.fn()} />);
    expect(screen.getByText(/Defaults: Claude \+ Gemini/i)).toBeInTheDocument();

    render(<McpHub connectors={state.mcpConnectors} aiProviders={state.aiProviders} onChange={vi.fn()} />);
    expect(screen.getByText(/108 Tools Registered/i)).toBeInTheDocument();
  });
});
