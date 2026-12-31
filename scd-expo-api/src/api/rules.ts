import { ApiError, request } from './client';
import type { Platform, Rule, RuleInput, SaveRuleResult } from './types';

export const getRules = () => request<Rule[]>('/api/rules/');

/** Reuse the same mutationId when retrying the same change. */
export async function saveRule(
  platform: Platform, input: RuleInput, mutationId: string,
): Promise<SaveRuleResult> {
  try {
    const rule = await request<Rule>(`/api/rules/${platform}/`, 'PUT',
      { ...input, mutation_id: mutationId });
    return { ok: true, rule };
  } catch (e) {
    if (e instanceof ApiError && e.status === 409) {
      return { ok: false, current: (e.body as { current: Rule | null }).current };
    }
    throw e;
  }
}
