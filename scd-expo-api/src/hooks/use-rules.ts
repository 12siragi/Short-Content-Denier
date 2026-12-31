import { randomUUID } from 'expo-crypto';
import { useCallback, useEffect, useRef, useState } from 'react';
import { setNativeRules } from '../../modules/scd-blocker';
import { errorMessage } from '../api/errors';
import { getRules, saveRule } from '../api/rules';
import type { Platform, Rule, RuleInput } from '../api/types';

export function useRules() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Remembers the last unconfirmed change so a retry reuses its ID.
  // Never overwrite the phone's copy before the server has answered.
  const loaded = useRef(false);
  const pending = useRef<{ key: string; id: string } | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setRules(await getRules());
      loaded.current = true;
      setMessage(null);
    } catch (e) {
      setMessage(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  useEffect(() => { if (loaded.current) setNativeRules(rules); }, [rules]);

  const put = (rule: Rule) =>
    setRules((all) => [...all.filter((r) => r.platform !== rule.platform), rule]);

  async function save(platform: Platform, input: RuleInput) {
    const key = JSON.stringify([platform, input]);
    if (pending.current?.key !== key) pending.current = { key, id: randomUUID() };
    setSaving(true);
    try {
      const result = await saveRule(platform, input, pending.current.id);
      pending.current = null;
      if (result.ok) {
        put(result.rule);
        setMessage('Saved');
      } else {
        if (result.current) put(result.current);
        setMessage('Changed on another phone. Showing the latest.');
      }
      return result.ok;
    } catch (e) {
      setMessage(errorMessage(e));
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { rules, loading, saving, message, save, reload };
}
