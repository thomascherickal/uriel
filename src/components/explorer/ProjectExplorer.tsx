import React, { useState } from 'react';
import { buildExplorerSections } from '../../services/explorerTree';
import { ExplorerPanel, type ExplorerPanelProps } from './ExplorerPanel';
import { ExplorerRail } from './ExplorerRail';

type ProjectExplorerProps = Omit<ExplorerPanelProps, 'onCollapse'> & { startOpen?: boolean };

/** Permanent left menu on every screen: rolled up to an icon rail, it opens into the full explorer when clicked and stays open after a choice until rolled up. */
export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({ startOpen = false, ...props }) => {
  const [open, setOpen] = useState(startOpen);
  const [only, setOnly] = useState<string | undefined>(undefined);
  const close = () => { setOpen(false); setOnly(undefined); };
  return (
    <aside className={`sidebar explorer-pane no-print ${open ? 'expanded' : 'rail'}`} aria-label="Project Explorer">
      {open
        ? <ExplorerPanel {...props} onCollapse={close} onlySection={only} onShowAll={() => setOnly(undefined)} />
        : <ExplorerRail sections={buildExplorerSections(props.state)} onExpand={() => setOpen(true)} onOpenSection={(id) => { setOnly(id); setOpen(true); }} />}
    </aside>
  );
};
