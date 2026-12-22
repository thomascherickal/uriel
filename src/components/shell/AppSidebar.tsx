import React, { useState } from 'react';
import { AppWindow, ChevronDown, ChevronRight, Download, LogOut, Moon, Sun } from 'lucide-react';
import type { ScreenKey, ThemeMode } from '../../types';
import { isDarkTheme } from '../../data/themes';
import { BrandIcon } from '../common/BrandIcon';
import { NAV_GROUPS, NAV_ITEMS } from './navHierarchy';

export { NAV_ITEMS };

interface AppSidebarProps {
  profileName: string;
  screen: ScreenKey;
  theme: ThemeMode;
  unhandledMailCount: number;
  mcpCount: number;
  canInstallPwa: boolean;
  onSelectScreen: (key: ScreenKey) => void;
  onInstallPwa: () => void;
  onToggleTheme: () => void;
  onLockVault: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  profileName, screen, theme, unhandledMailCount, mcpCount, canInstallPwa,
  onSelectScreen, onInstallPwa, onToggleTheme, onLockVault,
}) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const toggleGroup = (id: string) => setCollapsed((c) => ({ ...c, [id]: !c[id] }));

  return (
    <aside className="sidebar no-print" aria-label="Primary navigation">
      <div className="brand-plate">
        <div className="brand-dial"><BrandIcon size={38} /></div>
        <div><div className="brand-title">Uriel · Digital Assistant</div><div className="brand-sub">{profileName}</div></div>
      </div>
      <nav className="nav-list">
        {NAV_GROUPS.map((group) => {
          const isOpen = !collapsed[group.id];
          return (
            <div key={group.id} className="nav-group">
              <button type="button" className="nav-group-btn" aria-expanded={isOpen} onClick={() => toggleGroup(group.id)}>
                <span>{group.label}</span>
                {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              </button>
              {isOpen && (
                <div className="nav-group-items">
                  {group.items.map((item) => (
                    <button key={item.key} type="button" className={`nav-item ${screen === item.key ? 'active' : ''}`} onClick={() => onSelectScreen(item.key)}>
                      {item.icon}<span>{item.label}</span>
                      {item.key === 'inbox' && unhandledMailCount > 0 && <span className="nav-badge font-mono">{unhandledMailCount}</span>}
                      {item.key === 'mcp' && <span className="nav-badge font-mono">{mcpCount}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <button type="button" className="btn btn-sm btn-cobalt" onClick={() => onSelectScreen('settings')}><AppWindow size={14} /> Create Standalone App</button>
        {canInstallPwa && <button type="button" className="btn btn-primary btn-sm" onClick={onInstallPwa}><Download size={14} /> Install PWA App</button>}
        <button type="button" className="btn btn-sm" onClick={onToggleTheme}>{isDarkTheme(theme) ? <Sun size={14} /> : <Moon size={14} />} {isDarkTheme(theme) ? 'Light Mode' : 'Dark Mode'}</button>
        <button type="button" className="btn btn-sm btn-danger" onClick={onLockVault}><LogOut size={14} /> Show Splash Screen</button>
      </div>
    </aside>
  );
};
