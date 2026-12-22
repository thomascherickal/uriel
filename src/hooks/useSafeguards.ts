import { useEffect, type SetStateAction } from 'react';
import type { SupervisorState } from '../types';
import { useAutosave } from './useAutosave';
import { useDayRollover } from './useDayRollover';

export { AUTOSAVE_PAUSED } from './useAutosave';

interface Args {
  state: SupervisorState;
  edits: number;
  auth: { ready: boolean; showReloadModal: boolean; account: { email: string } };
  replaceState: (u: SetStateAction<SupervisorState>) => void;
  onSaved: (savedAt: string) => void;
}

/** Autosave and the daily reset, both held back until the vault reload question is answered. */
export function useSafeguards({ state, edits, auth, replaceState, onSaved }: Args) {
  const autosave = useAutosave({ state, edits, active: auth.ready, email: auth.account.email, onSaved });
  useDayRollover(auth.ready, state, replaceState);
  const { resume } = autosave;
  useEffect(() => { if (auth.showReloadModal) resume(); }, [auth.showReloadModal, resume]);
  return autosave;
}
