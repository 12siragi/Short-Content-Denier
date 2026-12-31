import type { Platform, Rule, RuleInput } from '../api/types';

export const PLATFORMS: { id: Platform; name: string; sub: string }[] = [
  { id: 'instagram', name: 'Instagram Reels', sub: 'Messages and posts stay open' },
  { id: 'youtube', name: 'YouTube Shorts', sub: 'Normal videos stay open' },
  { id: 'tiktok', name: 'TikTok feed', sub: 'Messages and profiles stay open' },
];

export const toInput = (rule?: Rule): RuleInput => ({
  enabled: rule?.enabled ?? false,
  days: rule?.days ?? [0, 1, 2, 3, 4],
  start: rule?.start ?? '08:00:00',
  end: rule?.end ?? '17:00:00',
  timezone: rule?.timezone ?? 'Africa/Nairobi',
  version: rule?.version ?? 0,
});
