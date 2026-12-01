import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface TreeNodeCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeTone?: 'brass' | 'emerald' | 'cobalt' | 'crimson' | 'neutral';
  level?: 1 | 2 | 3;
  defaultOpen?: boolean;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const TreeNodeCard: React.FC<TreeNodeCardProps> = ({
  title,
  subtitle,
  badge,
  badgeTone = 'neutral',
  level = 1,
  defaultOpen = false,
  icon,
  actions,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const pillClass = badgeTone === 'neutral' ? 'pill' : `pill pill-${badgeTone}`;

  return (
    <div className={`tree-node tree-level-${level}`}>
      <div className="tree-node-head">
        <button
          type="button"
          className="tree-toggle"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="tree-chevron">{open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</span>
          {icon && <span className="tree-icon">{icon}</span>}
          <span className="tree-titles">
            <span className="tree-title">{title}</span>
            {subtitle && <span className="tree-subtitle">{subtitle}</span>}
          </span>
        </button>
        <div className="tree-meta">
          {badge && <span className={`${pillClass} font-mono`}>{badge}</span>}
          {actions}
        </div>
      </div>
      {open && <div className="tree-node-body">{children}</div>}
    </div>
  );
};
