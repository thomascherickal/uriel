import React from 'react';
import type { GistSyncConfig, SupervisorState } from '../../types';
import { StandaloneBuilderCard } from '../StandaloneBuilderCard';
import { EncryptedSyncCard } from '../sync/EncryptedSyncCard';
import { AboutUrielCard } from './AboutUrielCard';
import { YourDataCard } from './YourDataCard';
import { TimezoneCard } from './TimezoneCard';
import { OpenRouterCard } from './OpenRouterCard';
import { InterfaceCard } from './InterfaceCard';
import { AdvancedOnly } from '../common/UiMode';

interface SettingsViewProps {
  state: SupervisorState;
  canInstallPwa: boolean;
  onTriggerPwaInstall: () => void;
  onChangeState: (updater: (s: SupervisorState) => SupervisorState) => void;
  onPushGist: () => Promise<void>;
  onPullAndMergeGist: () => Promise<void>;
  onMergeLocalDiskFile: () => Promise<void>;
}

const WIDGET_TOGGLES = [
  ['showCommandRail', 'Pin Live Daily Command Rail'],
  ['showGmailDigest', 'Show Important Gmail Digest Card'],
  ['showWeeklyQuotas', 'Show Weekly Publishing Quotas'],
  ['showViolinTimer', 'Enable Violin Practice Stopwatch'],
  ['showSkipCounter', 'Enable 600-Skip Counter'],
  ['showRustTrack', 'Show Rust Systems Dev US Track'],
] as const;

export const SettingsView: React.FC<SettingsViewProps> = ({
  state, canInstallPwa, onTriggerPwaInstall, onChangeState, onPushGist, onPullAndMergeGist, onMergeLocalDiskFile,
}) => {
  const gistSync: GistSyncConfig = state.gistSync ?? { gistId: '', githubToken: '', lastSyncedAt: null };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <InterfaceCard profile={state.profile} onChange={(patch) => onChangeState((s) => ({ ...s, profile: { ...s.profile, ...patch } }))} />
      <EncryptedSyncCard
        config={gistSync}
        onChangeConfig={(next) => onChangeState((s) => ({ ...s, gistSync: next }))}
        onPushGist={onPushGist}
        onPullAndMergeGist={onPullAndMergeGist}
        onMergeLocalDiskFile={onMergeLocalDiskFile}
      />
      <AdvancedOnly title="standalone app builder"><StandaloneBuilderCard state={state} canInstallPwa={canInstallPwa} onTriggerPwaInstall={onTriggerPwaInstall} /></AdvancedOnly>
      <div className="grid-2">
        <AboutUrielCard />
        <YourDataCard state={state} />
        <OpenRouterCard providers={state.aiProviders} onChange={(update) => onChangeState((s) => ({ ...s, aiProviders: update(s.aiProviders) }))} />
        <TimezoneCard timezone={state.profile.timezone} onChange={(timezone) => onChangeState((s) => ({ ...s, profile: { ...s.profile, timezone } }))} />
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.15rem' }}>Dashboard Widget Customization</h2>
          {WIDGET_TOGGLES.map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: '0.86rem' }}>
              <input type="checkbox" checked={state.profile.customWidgets[key]} onChange={(e) => onChangeState((s) => ({ ...s, profile: { ...s.profile, customWidgets: { ...s.profile.customWidgets, [key]: e.target.checked } } }))} />
              {label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
