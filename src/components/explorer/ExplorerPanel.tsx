import React, { useMemo, useState } from 'react';
import { isProtected } from '../../lib/accounts/session';
import { AppWindow, ChevronDown, ChevronRight, Download, Folder, LogOut, PanelLeftClose, Search } from 'lucide-react';
import type { SupervisorState } from '../../types';
import { buildExplorerSections, targetToId, type ExplorerNodeTarget } from '../../services/explorerTree';
import { BrandIcon } from '../common/BrandIcon'; import { ThemeCycleButton } from '../shell/ThemeCycleButton';

export interface ExplorerPanelProps {
  state: SupervisorState;
  selectedTarget: ExplorerNodeTarget;
  canInstallPwa: boolean;
  onSelectTarget: (target: ExplorerNodeTarget) => void;
  onInstallPwa: () => void;
  onToggleTheme: () => void;
  onLockVault: () => void;
  onCollapse: () => void;
  /** When set, only this section is listed (opened from its rail icon). */
  onlySection?: string;
  onShowAll?: () => void;
}

export const ExplorerPanel: React.FC<ExplorerPanelProps> = ({
  state, selectedTarget, canInstallPwa, onSelectTarget, onInstallPwa, onToggleTheme, onLockVault, onCollapse, onlySection, onShowAll,
}) => {
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ ai: true, mcp: true });
  const selectedId = targetToId(selectedTarget);

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return buildExplorerSections(state)
      .map((sec) => ({
        ...sec,
        items: q ? sec.items.filter((i) => i.label.toLowerCase().includes(q) || sec.label.toLowerCase().includes(q)) : sec.items,
      }))
      .filter((sec) => sec.items.length > 0 && (!onlySection || sec.id === onlySection));
  }, [state, query, onlySection]);

  const toggleSection = (id: string) => setCollapsed((c) => ({ ...c, [id]: !c[id] }));

  return (
    <>
      <div className="brand-plate">
        <div className="brand-dial"><BrandIcon size={38} /></div>
        <div className="explorer-brand-text">
          <div className="brand-title">Uriel · Digital Assistant</div>
          <div className="brand-sub">{state.profile.name}</div>
        </div>
        <button type="button" className="btn btn-sm" style={{ marginLeft: 'auto' }} onClick={onCollapse} aria-label="Roll up the menu"><PanelLeftClose size={14} /></button>
      </div>

      <div className="explorer-search">
        <Search size={14} className="explorer-search-icon" />
        <input
          className="input explorer-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter Explorer..."
          aria-label="Filter Project Explorer"
        />
      </div>

      {onlySection && onShowAll && <button type="button" className="btn btn-sm explorer-show-all" onClick={onShowAll}>Show the whole menu</button>}
      <nav className="nav-list explorer-tree" aria-label="Hierarchy labels">
        {sections.map((section) => {
          const isOpen = Boolean(query.trim()) || Boolean(onlySection) || !collapsed[section.id];
          return (
            <div key={section.id} className="nav-group">
              <button type="button" className="nav-group-btn" aria-expanded={isOpen} onClick={() => toggleSection(section.id)}>
                <span className="explorer-group-label"><Folder size={13} /> {section.label}</span>
                <span className="explorer-group-meta">
                  <span className="font-mono">{section.countBadge}</span>
                  {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </span>
              </button>
              {isOpen && (
                <div className="nav-group-items">
                  {section.items.map((item) => (
                    <button key={item.id} type="button" className={`nav-item explorer-leaf ${selectedId === item.id ? 'active' : ''}`} onClick={() => { onSelectTarget(item.target); onCollapse(); }} title={item.label}>
                      <span className="explorer-leaf-label">{item.label}</span>
                      {item.badge && <span className="nav-badge font-mono">{item.badge}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button type="button" className="btn btn-sm btn-cobalt" onClick={() => onSelectTarget({ kind: 'standalone' })}><AppWindow size={14} /> Standalone App</button>
        {canInstallPwa && <button type="button" className="btn btn-primary btn-sm" onClick={onInstallPwa}><Download size={14} /> Install PWA</button>}
        <ThemeCycleButton theme={state.theme} onCycle={onToggleTheme} />
        <button type="button" className="btn btn-sm btn-danger" onClick={onLockVault}><LogOut size={14} /> {isProtected() ? 'Lock / Switch User' : 'Show Splash Screen'}</button>
      </div>
    </>
  );
};
