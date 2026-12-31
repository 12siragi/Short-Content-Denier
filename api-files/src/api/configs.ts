import { request } from './client';
import type { DetectorConfigs, Platform } from './types';

/** appVersions: Android version code of each installed app */
export function getDetectorConfigs(appVersions: Partial<Record<Platform, number>>) {
  const query = Object.entries(appVersions).map(([p, v]) => `${p}=${v}`).join('&');
  return request<DetectorConfigs>(`/api/detector-configs/?${query}`);
}
