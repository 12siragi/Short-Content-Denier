import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Platform, Weekday } from '../api/types';
import { Button, c, Card, Field, Heading, Note, Screen, Spacer, Toggle } from '../components/scd-ui';
import type { useRules } from '../hooks/use-rules';
import { PLATFORMS, toInput } from './platforms';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function ScheduleScreen({ platform, store, onDone }: {
  platform: Platform; store: ReturnType<typeof useRules>; onDone: () => void;
}) {
  const [initial] = useState(() => toInput(store.rules.find((r) => r.platform === platform)));
  const [days, setDays] = useState<Weekday[]>(initial.days);
  const [start, setStart] = useState(initial.start.slice(0, 5));
  const [end, setEnd] = useState(initial.end.slice(0, 5));
  const [allDay, setAllDay] = useState(initial.start === initial.end);
  const valid = allDay || (TIME.test(start) && TIME.test(end) && start !== end);

  async function save() {
    const ok = await store.save(platform, {
      ...initial, enabled: true, days,
      start: allDay ? '00:00' : start,
      end: allDay ? '00:00' : end,
    });
    if (ok) onDone();
  }

  return (
    <Screen>
      <Heading title={PLATFORMS.find((p) => p.id === platform)!.name} sub="Choose when to block it" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {DAYS.map((name, i) => {
          const day = i as Weekday;
          const on = days.includes(day);
          return (
            <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: on }}
              onPress={() => setDays(on ? days.filter((d) => d !== day) : [...days, day])}
              style={{ paddingHorizontal: 14, height: 44, justifyContent: 'center', borderRadius: 12, backgroundColor: on ? c.blue : c.white }}>
              <Text style={{ color: on ? c.white : c.ink, fontWeight: '600' }}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
      {!allDay && <Field label="From (HH:MM)" value={start} onChange={setStart} />}
      {!allDay && <Field label="Until (HH:MM)" value={end} onChange={setEnd} />}
      <Card title="All day" sub="Ignore start and end times" right={<Toggle label="All day" value={allDay} onChange={setAllDay} />} />
      {!valid && <Note>Use two different times like 08:00 and 17:00.</Note>}
      {store.message && <Note>{store.message}</Note>}
      <Spacer />
      <Button title="Save" disabled={!valid || store.saving} onPress={save} />
      <Button outline title="Cancel" onPress={onDone} />
    </Screen>
  );
}
