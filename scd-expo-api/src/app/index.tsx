import { useState } from 'react';
import type { Platform } from '../api/types';
import { useAuth } from '../hooks/use-auth';
import { useRules } from '../hooks/use-rules';
import { AccountScreen } from '../screens/account';
import { HomeScreen } from '../screens/home';
import { LoginScreen } from '../screens/login';
import { ScheduleScreen } from '../screens/schedule';

export default function App() {
  const auth = useAuth();
  if (auth.status === 'loading') return null;
  if (auth.status === 'signedOut') return <LoginScreen auth={auth} />;
  return <SignedIn auth={auth} />;
}

function SignedIn({ auth }: { auth: ReturnType<typeof useAuth> }) {
  const store = useRules();
  const [view, setView] = useState<'home' | 'account' | Platform>('home');
  const home = () => setView('home');

  if (view === 'account') return <AccountScreen auth={auth} onBack={home} />;
  if (view !== 'home') return <ScheduleScreen platform={view} store={store} onDone={home} />;
  return <HomeScreen store={store} onEdit={setView} onAccount={() => setView('account')} />;
}
