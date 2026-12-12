import type { ObservationEvent } from "../domain/observation-event";
import { ppeChecks } from "../domain/monitoring-configuration";
import { demoReviewers } from "../domain/violation-alert";
import type { InAppNotification, ViolationAlertConfiguration } from "../domain/violation-alert";

const configurationKey = "kitchen-monitoring.violation-alerts.v1";
const notificationsKey = "kitchen-monitoring.in-app-notifications.v1";
export const defaultViolationAlertConfiguration: ViolationAlertConfiguration = {
  violationTypes: [],
  reviewerIds: [],
};

function isUniqueStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string") &&
    new Set(value).size === value.length;
}

export function isViolationAlertConfiguration(value: unknown): value is ViolationAlertConfiguration {
  if (!value || typeof value !== "object") return false;
  const configuration = value as Partial<ViolationAlertConfiguration>;
  return isUniqueStringList(configuration.violationTypes) &&
    configuration.violationTypes.every((type) => ppeChecks.includes(type as typeof ppeChecks[number])) &&
    isUniqueStringList(configuration.reviewerIds) &&
    configuration.reviewerIds.every((id) => demoReviewers.some((reviewer) => reviewer.id === id));
}

export function loadViolationAlertConfiguration(): ViolationAlertConfiguration {
  try {
    const saved = window.localStorage.getItem(configurationKey);
    if (!saved) return defaultViolationAlertConfiguration;
    const parsed: unknown = JSON.parse(saved);
    return isViolationAlertConfiguration(parsed) ? parsed : defaultViolationAlertConfiguration;
  } catch {
    return defaultViolationAlertConfiguration;
  }
}

export function saveViolationAlertConfiguration(configuration: ViolationAlertConfiguration): boolean {
  if (!isViolationAlertConfiguration(configuration)) return false;
  try {
    window.localStorage.setItem(configurationKey, JSON.stringify(configuration));
    return true;
  } catch {
    return false;
  }
}

function isInAppNotification(value: unknown): value is InAppNotification {
  if (!value || typeof value !== "object") return false;
  const notification = value as Partial<InAppNotification>;
  return typeof notification.id === "string" && typeof notification.eventId === "string" &&
    typeof notification.recipientId === "string" && demoReviewers.some((reviewer) => reviewer.id === notification.recipientId) &&
    typeof notification.createdAt === "string" &&
    (notification.readAt === undefined || typeof notification.readAt === "string");
}

export function loadInAppNotifications(): InAppNotification[] {
  try {
    const saved = window.localStorage.getItem(notificationsKey);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.every(isInAppNotification) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInAppNotifications(notifications: InAppNotification[]): boolean {
  try {
    window.localStorage.setItem(notificationsKey, JSON.stringify(notifications));
    return true;
  } catch {
    return false;
  }
}

export function syncViolationNotifications(
  events: ObservationEvent[],
  configuration: ViolationAlertConfiguration,
): InAppNotification[] {
  const storedNotifications = loadInAppNotifications();
  const eventIds = new Set(events.map((event) => event.id));
  const notifications = storedNotifications.filter((notification) => eventIds.has(notification.eventId));
  let changed = notifications.length !== storedNotifications.length;
  const existingIds = new Set(notifications.map((notification) => notification.id));
  const next = [...notifications];
  for (const event of events) {
    if (event.currentLabel !== "Non-compliant" || !configuration.violationTypes.includes(event.requirement)) continue;
    for (const recipientId of configuration.reviewerIds) {
      const id = `${event.id}:${recipientId}`;
      if (existingIds.has(id)) continue;
      existingIds.add(id);
      changed = true;
      next.push({ id, eventId: event.id, recipientId, createdAt: new Date().toISOString() });
    }
  }
  if (changed) saveInAppNotifications(next);
  return next;
}
