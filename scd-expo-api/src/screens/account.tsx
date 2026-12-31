import { Alert } from 'react-native';
import { Button, Card, Heading, Note, Screen, Spacer } from '../components/scd-ui';
import type { useAuth } from '../hooks/use-auth';

export function AccountScreen({ auth, onBack }: { auth: ReturnType<typeof useAuth>; onBack: () => void }) {
  const confirmDelete = () =>
    Alert.alert('Delete account?', 'This removes your account and rules for good.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => auth.remove() },
    ]);

  return (
    <Screen>
      <Heading title="Account" sub="Manage your sign-in and data." />
      <Card title="Rules" sub="Stored on your account" />
      {auth.error && <Note>{auth.error}</Note>}
      <Spacer />
      <Button outline title="Back" onPress={onBack} />
      <Button outline title="Log out" disabled={auth.busy} onPress={auth.logout} />
      <Button outline title="Delete account" disabled={auth.busy} onPress={confirmDelete} />
    </Screen>
  );
}
