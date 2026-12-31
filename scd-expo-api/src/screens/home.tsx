import type { Platform } from '../api/types';
import { Button, Card, Heading, Note, Screen, Spacer, Toggle } from '../components/scd-ui';
import type { useRules } from '../hooks/use-rules';
import { PLATFORMS, toInput } from './platforms';

export function HomeScreen({ store, onEdit, onAccount }: {
  store: ReturnType<typeof useRules>; onEdit: (p: Platform) => void; onAccount: () => void;
}) {
  return (
    <Screen>
      <Heading title="Your rules" sub="Blocking works for Instagram Reels and YouTube Shorts, for now." />
      {PLATFORMS.map((p) => {
        const rule = store.rules.find((r) => r.platform === p.id);
        return (
          <Card key={p.id} title={p.name} sub={`${p.sub} · tap for schedule`} onPress={() => onEdit(p.id)}
            right={<Toggle label={p.name} value={rule?.enabled ?? false} disabled={store.loading || store.saving}
              onChange={(enabled) => store.save(p.id, { ...toInput(rule), enabled })} />} />
        );
      })}
      {store.message && <Note>{store.message}</Note>}
      <Spacer />
      <Button outline title="Account" onPress={onAccount} />
    </Screen>
  );
}
