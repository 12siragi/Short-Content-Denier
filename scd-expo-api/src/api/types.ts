export type Platform = 'instagram' | 'tiktok' | 'youtube';
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Monday

export interface Credentials { username: string; password: string }
export interface Tokens { access: string; refresh: string }

export interface Rule {
  platform: Platform;
  enabled: boolean;
  days: Weekday[];
  start: string; // "HH:MM:SS"; start === end means all day
  end: string;
  timezone: string; // e.g. "Africa/Nairobi"
  version: number;
}

/** version 0 creates the rule */
export type RuleInput = Omit<Rule, 'platform'>;

export type SaveRuleResult =
  | { ok: true; rule: Rule }
  | { ok: false; current: Rule | null }; // someone else changed it first

export interface Signature { id: string; view_id: string }
export interface DetectorConfig { config_version: number; signatures: Signature[] }
export type DetectorConfigs = Partial<Record<Platform, DetectorConfig>>;
