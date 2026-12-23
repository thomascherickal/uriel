import type { TimeBlock } from '../../../types';

const WEIGHTS = [4, 3, 2, 2, 2, 1];
const PILLARS = ['Deep Work', 'Execution', 'Comms', 'Learning', 'Review', 'Close-down'];

const toMin = (hm: string): number => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
const toHm = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** Splits the working day into six back-to-back blocks, longest first, snapped to 5 minutes. */
export function layoutBlocks(id: string, start: string, end: string, titles: string[]): TimeBlock[] {
  const from = toMin(start);
  const total = toMin(end) - from;
  const sum = WEIGHTS.reduce((a, b) => a + b, 0);
  let used = 0;
  let acc = 0;
  return titles.map((title, i) => {
    acc += WEIGHTS[i];
    const stop = i === titles.length - 1 ? total : Math.round((total * acc) / sum / 5) * 5;
    const block: TimeBlock = {
      id: `tb-${id}-${i + 1}`, start: toHm(from + used), end: toHm(from + stop),
      title, pillar: PILLARS[i], frequency: 'weekdays', ...(i === 0 ? { locked: true } : {}),
    };
    used = stop;
    return block;
  });
}
