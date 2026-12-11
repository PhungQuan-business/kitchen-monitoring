import {
  defaultObservationRetentionSettings,
  isObservationRetentionSettings,
} from "../domain/retention-settings";
import type { ObservationRetentionSettings } from "../domain/retention-settings";

const storageKey = "kitchen-monitoring.retention-settings.v1";

export function loadObservationRetentionSettings(): ObservationRetentionSettings {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return defaultObservationRetentionSettings;
    const parsed: unknown = JSON.parse(saved);
    return isObservationRetentionSettings(parsed) ? parsed : defaultObservationRetentionSettings;
  } catch {
    return defaultObservationRetentionSettings;
  }
}

export function saveObservationRetentionSettings(settings: ObservationRetentionSettings): boolean {
  if (!isObservationRetentionSettings(settings)) return false;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}
