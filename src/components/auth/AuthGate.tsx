import React, { useEffect, useRef, useState } from 'react';
import { findPlainData, migratePlainData, type PlainData } from '../../lib/accounts/migrate';
import { requireSignIn } from '../../lib/accounts/session';
import { hasUsers } from '../../lib/accounts/userFiles';
import { AuthForm, type AuthMode } from './AuthForm';
import { RecoveryNotice } from './RecoveryNotice';
import { TooltipLayer } from '../common/TooltipLayer';

/** Stands in front of the app: nothing is shown or saved until a user has signed in. */
export const AuthGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AuthMode | null>(null);
  const [recovery, setRecovery] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const plain = useRef<PlainData | null>(null);

  useEffect(() => {
    void (async () => {
      const exists = await hasUsers();
      // Older unencrypted data is read before sign-in is enforced, and only for the first user.
      if (!exists) plain.current = await findPlainData().catch(() => null);
      requireSignIn();
      setMode(exists ? 'login' : 'create');
    })();
  }, []);

  const done = async (next: string | null) => {
    if (plain.current) {
      await migratePlainData(plain.current).catch((err: Error) => setWarning(err.message));
      plain.current = null;
    }
    if (next) setRecovery(next);
    else setReady(true);
  };

  if (ready) return <>{warning && <div role="alert">{warning}</div>}{children}</>;
  if (!mode) return null;
  return (
    <div className="modal-backdrop">
      <TooltipLayer enabled />
      {recovery
        ? <RecoveryNotice code={recovery} onContinue={() => setReady(true)} />
        : <AuthForm key={mode} mode={mode} onMode={setMode} onDone={done} />}
    </div>
  );
};
