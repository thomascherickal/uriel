import React from 'react';
import {
  Activity, AlarmClock, BedDouble, Bot, CalendarCheck, Flame,
  Gauge, Mail, Settings, Sliders, Target, Wrench,
} from 'lucide-react';
import type { ScreenKey } from '../../types';

export interface NavItemDef {
  key: ScreenKey;
  label: string;
  icon: React.ReactNode;
}

export interface NavGroupDef {
  id: string;
  label: string;
  items: NavItemDef[];
}

export const NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'command',
    label: 'Command',
    items: [
      { key: 'command', label: 'Command Center', icon: <Gauge size={15} /> },
      { key: 'focus', label: 'Focus Cockpit', icon: <Flame size={15} /> },
    ],
  },
  {
    id: 'goals',
    label: 'Goals & Health',
    items: [
      { key: 'goals', label: 'Goals & Deadlines', icon: <Target size={15} /> },
      { key: 'habits', label: 'Fitness & Violin', icon: <Activity size={15} /> },
      { key: 'sleep', label: 'Sleep Timer', icon: <BedDouble size={15} /> },
    ],
  },
  {
    id: 'schedule',
    label: 'Rhythm & Reviews',
    items: [
      { key: 'scheduler', label: 'Daily Scheduler', icon: <AlarmClock size={15} /> },
      { key: 'saturday', label: 'Saturday Review', icon: <CalendarCheck size={15} /> },
    ],
  },
  {
    id: 'intel',
    label: 'Intelligence & MCP',
    items: [
      { key: 'ai', label: 'AI Hub (Claude + Gemini)', icon: <Bot size={15} /> },
      { key: 'mcp', label: 'MCP Tools & Permissions', icon: <Wrench size={15} /> },
      { key: 'inbox', label: 'Gmail Digest', icon: <Mail size={15} /> },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      { key: 'wizard', label: '6-Phase Setup', icon: <Sliders size={15} /> },
      { key: 'settings', label: 'Settings & Sync', icon: <Settings size={15} /> },
    ],
  },
];

export const NAV_ITEMS: NavItemDef[] = NAV_GROUPS.flatMap((g) => g.items);
