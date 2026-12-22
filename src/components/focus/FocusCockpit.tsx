import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { completeFocusSession } from '../../services/focusEngine';
import { resolveWorkspaceCustomization } from '../../services/customization/mutators';
import { SlippageRadarCard } from './SlippageRadarCard';
import { FocusTimerCard } from './FocusTimerCard';
import { FocusInsightsCard } from './FocusInsightsCard';

interface FocusCockpitProps {
  state: SupervisorState;
  initialMinutes: number;
  onChangeState: (next: SupervisorState) => void;
}

export const FocusCockpit: React.FC<FocusCockpitProps> = ({
  state,
  initialMinutes,
  onChangeState,
}) => {
  const defaultKey = state.projects[0]
    ? `project:${state.projects[0].id}`
    : state.habits[0]
    ? `habit:${state.habits[0].id}`
    : 'project:none';
  const [targetKey, setTargetKey] = useState(defaultKey);
  const sessions = state.focusSessions ?? [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <FocusTimerCard
          key={initialMinutes}
          projects={state.projects}
          habits={state.habits}
          initialMinutes={initialMinutes}
          breakMinutes={resolveWorkspaceCustomization(state).breakMinutes}
          selectedTargetKey={targetKey}
          onSelectTargetKey={setTargetKey}
          onCompleteSession={(payload) =>
            onChangeState(completeFocusSession(state, payload))
          }
        />
        <SlippageRadarCard
          projects={state.projects}
          onStartFocusForProject={(id) => setTargetKey(`project:${id}`)}
        />
      </div>

      <FocusInsightsCard sessions={sessions} />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} /> Completed Focus Sessions ({sessions.length})
          </h3>
        </div>
        {sessions.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            Complete a Focus Session above to auto-credit your linked Project or Habit.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sessions.slice(0, 8).map((s) => (
              <div
                key={s.id}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <div>
                  <strong>{s.targetLabel}</strong>
                  {s.notes && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>{s.notes}</div>
                  )}
                </div>
                <span className="pill pill-emerald font-mono">
                  {s.durationMinutes}m · {s.distractions} distractions
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
