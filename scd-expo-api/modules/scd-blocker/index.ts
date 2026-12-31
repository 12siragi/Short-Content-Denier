import { requireOptionalNativeModule } from 'expo';

const native = requireOptionalNativeModule<{ setRules(json: string): void }>('ScdBlocker');

/** Gives the blocker a copy of the rules. Does nothing in Expo Go. */
export const setNativeRules = (rules: unknown[]) => native?.setRules(JSON.stringify(rules));
