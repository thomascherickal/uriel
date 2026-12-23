import React, { useEffect, useState } from 'react';
import { CONTROL_SELECTOR, tipFor } from '../../services/tooltips/describe';

interface Tip { text: string; left: number; top: number; el: Element }
const TIP_ID = 'uriel-tooltip';

/** One floating help bubble for the whole app: shows 30+ word help when a control is hovered or focused. */
export const TooltipLayer: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    const hide = () => setTip((t) => { t?.el.removeAttribute('aria-describedby'); return null; });
    const show = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.(CONTROL_SELECTOR);
      if (!enabled || !el) return;
      const r = el.getBoundingClientRect();
      el.setAttribute('aria-describedby', TIP_ID);
      setTip({ el, text: tipFor(el), left: Math.max(8, Math.min(r.left, window.innerWidth - 348)), top: r.bottom + 8 });
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') hide(); };
    document.addEventListener('mouseover', show);
    document.addEventListener('focusin', show);
    document.addEventListener('mouseout', hide);
    document.addEventListener('focusout', hide);
    document.addEventListener('keydown', onKey);
    return () => {
      for (const [n, f] of [['mouseover', show], ['focusin', show], ['mouseout', hide], ['focusout', hide]] as const) document.removeEventListener(n, f);
      document.removeEventListener('keydown', onKey);
    };
  }, [enabled]);

  return enabled && tip ? <div id={TIP_ID} role="tooltip" className="uriel-tip no-print" style={{ left: tip.left, top: tip.top }}>{tip.text}</div> : null;
};
