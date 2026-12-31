import { useState } from 'react';
import { Button, Field, Heading, Note, Screen, Spacer } from '../components/scd-ui';
import type { useAuth } from '../hooks/use-auth';

export function LoginScreen({ auth }: { auth: ReturnType<typeof useAuth> }) {
  const [signUp, setSignUp] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const submit = () => (signUp ? auth.register : auth.login)({ username: username.trim(), password });

  return (
    <Screen>
      <Heading title={signUp ? 'Create your account' : 'Welcome back'} sub="Your rules follow you to a new phone." />
      <Field label="Username" value={username} onChange={setUsername} />
      <Field label="Password" value={password} onChange={setPassword} secure />
      {auth.error && <Note>{auth.error}</Note>}
      <Spacer />
      <Button title={signUp ? 'Sign up' : 'Log in'} disabled={auth.busy} onPress={submit} />
      <Button outline title={signUp ? 'I already have an account' : 'Create an account'} onPress={() => setSignUp(!signUp)} />
    </Screen>
  );
}
