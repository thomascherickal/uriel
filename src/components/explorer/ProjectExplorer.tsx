import React, { useState } from 'react';
import { buildExplorerSections } from '../../services/explorerTree';
import { ExplorerPanel, type ExplorerPanelProps } from './ExplorerPanel';
import { ExplorerRail } from './ExplorerRail';

type ProjectExplorerProps = Omit<ExplorerPanelProps, 'onCollapse'> & { startOpen?: boolean };

/** Permanent left menu on every screen: rolled up to an icon rail, it opens into the full explorer when clicked. */
export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({ startOpen = false, ...props }) => {
  const [open, setOpen] = useState(startOpen);
  return (
    <aside className={`sidebar explorer-pane no-print ${open ? 'expanded' : 'rail'}`} aria-label="Project Explorer">
      {open
        ? <ExplorerPanel {...props} onCollapse={() => setOpen(false)} />
        : <ExplorerRail sections={buildExplorerSections(props.state)} onExpand={() => setOpen(true)} />}
    </aside>
  );
};
