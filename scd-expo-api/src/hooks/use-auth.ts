import { useEffect, useState } from 'react';
import { setNativeRules } from '../../modules/scd-blocker';
import * as auth from '../api/auth';
import { errorMessage } from '../api/errors';
import { getTokens } from '../api/tokens';
import type { Credentials } from '../api/types';

export function useAuth() {
  const [status, setStatus] = useState<'loading' | 'signedOut' | 'signedIn'>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTokens()
      .then((t) => setStatus(t ? 'signedIn' : 'signedOut'))
      .catch(() => setStatus('signedOut'));
  }, []);

  async function run(action: () => Promise<void>, next: 'signedIn' | 'signedOut') {
    setBusy(true);
    setError(null);
    try {
      await action();
      if (next === 'signedOut') setNativeRules([]);
      setStatus(next);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return {
    status, busy, error,
    login: (c: Credentials) => run(() => auth.login(c), 'signedIn'),
    register: (c: Credentials) => run(() => auth.register(c), 'signedIn'),
    logout: () => run(auth.logout, 'signedOut'),
    remove: () => run(auth.deleteAccount, 'signedOut'),
  };
}
