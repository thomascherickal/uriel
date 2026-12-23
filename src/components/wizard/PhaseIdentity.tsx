import React, { useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import type { PresetId, UserProfile } from '../../types';
import { PRESET_CATEGORIES, ROLE_PRESETS, type PresetCategory } from '../../data/presets';
import { AdvancedOnly } from '../common/UiMode';

interface PhaseIdentityProps {
  profile: UserProfile;
  selectedPresetIds: PresetId[];
  onTogglePreset: (id: PresetId) => void;
  onClearPresets: () => void;
  onChangeProfile: (next: UserProfile) => void;
}

export const PhaseIdentity: React.FC<PhaseIdentityProps> = ({
  profile, selectedPresetIds, onTogglePreset, onClearPresets, onChangeProfile,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<PresetCategory[]>([]);

  const toggleCategory = (cat: PresetCategory) => {
    setSelectedCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ROLE_PRESETS.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false;
      return !q || p.label.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q) || p.roleTitle.toLowerCase().includes(q);
    });
  }, [search, selectedCategories]);

  const activePreset = ROLE_PRESETS.find((r) => r.id === selectedPresetIds[0]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div className="eyebrow">Select Roles &amp; Multiple Categories ({ROLE_PRESETS.length} Templates · {PRESET_CATEGORIES.length} Categories)</div>
        <span className="pill pill-brass font-mono">{selectedPresetIds.length} Selected · {filtered.length} Shown</span>
      </div>
      {selectedPresetIds.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', padding: 8, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)' }}>
          {selectedPresetIds.map((id) => {
            const role = ROLE_PRESETS.find((r) => r.id === id);
            return role ? (
              <button key={id} type="button" onClick={() => onTogglePreset(id)} className="pill pill-brass" style={{ border: 'none', cursor: 'pointer' }}>{role.label} <X size={11} /></button>
            ) : null;
          })}
          <button type="button" className="btn btn-sm" style={{ marginLeft: 'auto' }} onClick={onClearPresets}>Clear All</button>
        </div>
      )}
      {activePreset && (
        <pre style={{ margin: 0, padding: 10, borderRadius: 10, background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', fontSize: '0.78rem', whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.5 }}>
          {activePreset.detailedBrief}
        </pre>
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
          <input className="input" style={{ paddingLeft: 30 }} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${ROLE_PRESETS.length} presets...`} />
        </div>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }} role="group" aria-label="Filter preset categories">
          <button type="button" aria-pressed={selectedCategories.length === 0} className={`btn btn-sm ${selectedCategories.length === 0 ? 'btn-primary' : ''}`} onClick={() => setSelectedCategories([])}>All</button>
          {PRESET_CATEGORIES.map((c) => {
            const active = selectedCategories.includes(c);
            return <button key={c} type="button" aria-pressed={active} className={`btn btn-sm ${active ? 'btn-primary' : ''}`} onClick={() => toggleCategory(c)}>{c}</button>;
          })}
        </div>
      </div>
      <div className="grid-3" style={{ maxHeight: 270, overflowY: 'auto', paddingRight: 4 }}>
        {filtered.map((preset) => {
          const active = selectedPresetIds.includes(preset.id);
          return (
            <button key={preset.id} type="button" aria-pressed={active} onClick={() => onTogglePreset(preset.id)} style={{ textAlign: 'left', padding: 11, borderRadius: 10, cursor: 'pointer', background: active ? 'var(--accent-brass-soft)' : 'var(--bg-canvas)', border: active ? '1px solid var(--accent-brass)' : '1px solid var(--border-hairline)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 5 }}>{active && <CheckCircle2 size={13} style={{ color: 'var(--accent-brass)' }} />}{preset.label}</div>
              <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)', marginTop: 3 }}>{preset.tagline}</div>
            </button>
          );
        })}
      </div>
      <div className="grid-2">
        <div className="field"><label>Your Name</label><input className="input" value={profile.name} onChange={(e) => onChangeProfile({ ...profile, name: e.target.value })} /></div>
        <div className="field"><label>First name to greet you by (optional)</label><input className="input" value={profile.preferredName ?? ''} onChange={(e) => onChangeProfile({ ...profile, preferredName: e.target.value })} /></div>
        <div className="field"><label>Role / Mission Title</label><input className="input" value={profile.roleTitle} onChange={(e) => onChangeProfile({ ...profile, roleTitle: e.target.value })} /></div>
        <div className="field"><label>Timezone</label><input className="input font-mono" value={profile.timezone} onChange={(e) => onChangeProfile({ ...profile, timezone: e.target.value })} /></div>
        <AdvancedOnly title="working hours"><div className="grid-2">
          <div className="field"><label>Start</label><input type="time" className="input font-mono" value={profile.workStart} onChange={(e) => onChangeProfile({ ...profile, workStart: e.target.value })} /></div>
          <div className="field"><label>End</label><input type="time" className="input font-mono" value={profile.workEnd} onChange={(e) => onChangeProfile({ ...profile, workEnd: e.target.value })} /></div>
        </div></AdvancedOnly>
      </div>
    </div>
  );
};
