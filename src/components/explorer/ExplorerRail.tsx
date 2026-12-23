import React from 'react';
import { AlarmClock, Bot, LayoutDashboard, Plug, Settings, Target } from 'lucide-react';
import type { ExplorerSection } from '../../services/explorerTree';
import { BrandIcon } from '../common/BrandIcon';

const ICONS: Record<string, React.ReactNode> = {
  command: <LayoutDashboard size={18} />, projects: <Target size={18} />, rhythm: <AlarmClock size={18} />,
  ai: <Bot size={18} />, mcp: <Plug size={18} />, system: <Settings size={18} />,
};

interface ExplorerRailProps { sections: ExplorerSection[]; onExpand: () => void; onOpenSection: (id: string) => void }

/** The rolled-up menu: always on screen. The logo opens everything; each category icon opens only that category. */
export const ExplorerRail: React.FC<ExplorerRailProps> = ({ sections, onExpand, onOpenSection }) => (
  <nav className="rail-menu" aria-label="Rolled-up menu">
    <button type="button" className="rail-btn" onClick={onExpand} aria-label="Open the menu"><BrandIcon size={30} /></button>
    {sections.map((s) => (
      <button key={s.id} type="button" className="rail-btn" onClick={() => onOpenSection(s.id)} aria-label={s.label}>{ICONS[s.id]}</button>
    ))}
  </nav>
);
