import {
  availableModels,
  defaultMonitoringConfiguration,
  ppeChecks,
} from "../domain/monitoring-configuration";
import type { MonitoringConfiguration } from "../domain/monitoring-configuration";

const storageKey = "kitchen-monitoring.monitoring-configuration.v1";

function isUniqueStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string" && item.trim().length > 0) &&
    new Set((value as string[]).map((item) => item.trim().toLowerCase())).size === value.length;
}

function isMonitoringConfiguration(value: unknown): value is MonitoringConfiguration {
  if (!value || typeof value !== "object") return false;
  const configuration = value as Partial<MonitoringConfiguration>;
  return typeof configuration.activeModelId === "string" &&
    availableModels.some((model) => model.id === configuration.activeModelId) &&
    isUniqueStringList(configuration.enabledPpeChecks) && configuration.enabledPpeChecks.every((check) => ppeChecks.includes(check as typeof ppeChecks[number])) &&
    isUniqueStringList(configuration.jobRoles) && isUniqueStringList(configuration.uniformTypes);
}

export function loadMonitoringConfiguration(): MonitoringConfiguration {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return defaultMonitoringConfiguration;
    const parsed: unknown = JSON.parse(saved);
    return isMonitoringConfiguration(parsed) ? parsed : defaultMonitoringConfiguration;
  } catch {
    return defaultMonitoringConfiguration;
  }
}

export function saveMonitoringConfiguration(configuration: MonitoringConfiguration): boolean {
  if (!isMonitoringConfiguration(configuration)) return false;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(configuration));
    return true;
  } catch {
    return false;
  }
}
