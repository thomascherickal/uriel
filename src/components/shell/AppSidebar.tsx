import React from 'react';
import {
  Activity, AlarmClock, AppWindow, Bot, CalendarCheck, Compass,
  Download, Flame, Gauge, LogOut, Mail, Moon, Settings, Sliders, Sun, Target, Wrench,
} from 'lucide-react';
import type { ScreenKey, ThemeMode } from '../../types';

export const NAV_ITEMS: Array<{ key: ScreenKey; label: string; icon: React.ReactNode }> = [
  { key: 'command', label: 'Command Center', icon: <Gauge size={16} /> },
  { key: 'focus', label: 'Focus Cockpit', icon: <Flame size={16} /> },
  { key: 'goals', label: 'Goals & Deadlines', icon: <Target size={16} /> },
  { key: 'habits', label: 'Fitness & Violin', icon: <Activity size={16} /> },
  { key: 'inbox', label: 'Gmail Digest', icon: <Mail size={16} /> },
  { key: 'mcp', label: '32 MCP Tools', icon: <Wrench size={16} /> },
  { key: 'ai', label: 'AI Hub (Claude + Gemini)', icon: <Bot size={16} /> },
  { key: 'saturday', label: 'Saturday Review', icon: <CalendarCheck size={16} /> },
  { key: 'scheduler', label: 'Daily Scheduler', icon: <AlarmClock size={16} /> },
  { key: 'wizard', label: '6-Phase Setup', icon: <Sliders size={16} /> },
  { key: 'settings', label: 'Settings & Sync', icon: <Settings size={16} /> },
];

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
}) => (
  <aside className="sidebar no-print" aria-label="Primary navigation">
    <div className="brand-plate">
      <div className="brand-dial"><Compass size={18} /></div>
      <div><div className="brand-title">Digital Supervisor</div><div className="brand-sub">{profileName}</div></div>
    </div>
    <nav className="nav-list">
      {NAV_ITEMS.map((item) => (
        <button key={item.key} type="button" className={`nav-item ${screen === item.key ? 'active' : ''}`} onClick={() => onSelectScreen(item.key)}>
          {item.icon}<span>{item.label}</span>
          {item.key === 'inbox' && unhandledMailCount > 0 && <span className="nav-badge font-mono">{unhandledMailCount}</span>}
          {item.key === 'mcp' && <span className="nav-badge font-mono">{mcpCount}</span>}
        </button>
      ))}
    </nav>
    <div className="sidebar-footer">
      <button type="button" className="btn btn-sm btn-cobalt" onClick={() => onSelectScreen('settings')}><AppWindow size={14} /> Create Standalone App</button>
      {canInstallPwa && <button type="button" className="btn btn-primary btn-sm" onClick={onInstallPwa}><Download size={14} /> Install PWA App</button>}
      <button type="button" className="btn btn-sm" onClick={onToggleTheme}>{theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />} {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</button>
      <button type="button" className="btn btn-sm btn-danger" onClick={onLockVault}><LogOut size={14} /> Lock Vault</button>
    </div>
  </aside>
);
