import type { ObservationEvent } from "../domain/observation-event";
import type { ObservationRetentionSettings } from "../domain/retention-settings";
import { loadObservationRetentionSettings } from "./retention-settings";

const storageKey = "kitchen-monitoring.observation-events.v1";
const dayInMilliseconds = 24 * 60 * 60 * 1000;

export const sampleEvents: ObservationEvent[] = [
  {
    id: "EV-1042",
    happenedAt: "2026-12-11T06:42:18Z",
    area: "6th floor kitchen",
    camera: "Prep line · CAM-03",
    requirement: "Gloves",
    jobRole: "Cook",
    uniformType: "Chef coat",
    originalLabel: "Non-compliant",
    currentLabel: "Non-compliant",
    reviewStatus: "New",
    confidence: 82,
    frame: "/frames/kitchen-cam-03.svg",
    modelName: "Kitchen PPE · v2.4",
  },
  {
    id: "EV-1041",
    happenedAt: "2026-12-11T06:38:04Z",
    area: "6th floor kitchen",
    camera: "Hot line · CAM-01",
    requirement: "Masks",
    jobRole: "Kitchen assistant",
    uniformType: "Apron",
    originalLabel: "Non-compliant",
    currentLabel: "Non-compliant",
    reviewStatus: "Reviewed",
    confidence: 91,
    frame: "/frames/kitchen-cam-03.svg",
    modelName: "Kitchen PPE · v2.4",
  },
  {
    id: "EV-1039",
    happenedAt: "2026-12-11T06:31:52Z",
    area: "Main preparation kitchen",
    camera: "Wash station · CAM-02",
    requirement: "Hats",
    jobRole: "Cook",
    uniformType: "Chef coat",
    originalLabel: "Compliant",
    currentLabel: "Compliant",
    reviewStatus: "New",
    confidence: 96,
    modelName: "Kitchen PPE · v2.4",
  },
  {
    id: "EV-1038",
    happenedAt: "2026-12-11T06:27:11Z",
    area: "Main preparation kitchen",
    camera: "Prep line · CAM-03",
    requirement: "Boots",
    jobRole: "Cleaner",
    uniformType: "Sanitation uniform",
    originalLabel: "Uncertain",
    currentLabel: "Uncertain",
    reviewStatus: "New",
    confidence: 54,
    modelName: "Kitchen PPE · v2.4",
  },
  {
    id: "EV-1036",
    happenedAt: "2026-12-11T06:19:40Z",
    area: "6th floor kitchen",
    camera: "Hot line · CAM-01",
    requirement: "Protective clothing",
    jobRole: "Kitchen assistant",
    uniformType: "Apron",
    originalLabel: "Non-compliant",
    currentLabel: "Non-compliant",
    reviewStatus: "New",
    confidence: 87,
    frame: "/frames/kitchen-cam-03.svg",
    modelName: "Kitchen PPE · v2.4",
  },
];

function isObservationEvent(value: unknown): value is ObservationEvent {
  if (!value || typeof value !== "object") return false;
  const event = value as Partial<ObservationEvent>;
  return (
    typeof event.id === "string" &&
    typeof event.happenedAt === "string" &&
    Number.isFinite(Date.parse(event.happenedAt)) &&
    typeof event.requirement === "string" &&
    typeof event.originalLabel === "string" &&
    typeof event.currentLabel === "string"
  );
}

export function loadObservationEvents(): ObservationEvent[] {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return pruneExpiredObservationEvents(sampleEvents, loadObservationRetentionSettings());
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isObservationEvent)) {
      return pruneExpiredObservationEvents(sampleEvents, loadObservationRetentionSettings());
    }
    const retained = pruneExpiredObservationEvents(parsed, loadObservationRetentionSettings());
    if (hasExpiredData(parsed, retained)) saveObservationEvents(retained);
    return retained;
  } catch {
    return pruneExpiredObservationEvents(sampleEvents, loadObservationRetentionSettings());
  }
}

export function pruneExpiredObservationEvents(
  events: ObservationEvent[],
  settings: ObservationRetentionSettings,
  now = Date.now(),
): ObservationEvent[] {
  return events.flatMap((event) => {
    let retainedEvent = event;
    if (retainedEvent.frame && retainedEvent.originalLabel !== "Non-compliant") {
      retainedEvent = { ...retainedEvent };
      delete retainedEvent.frame;
    }
    const happenedAt = Date.parse(retainedEvent.happenedAt);
    if (!Number.isFinite(happenedAt)) return [retainedEvent];
    const age = now - happenedAt;
    if (age >= settings.eventMetadataDays * dayInMilliseconds) return [];
    if (!retainedEvent.frame || age < settings.violationFrameDays * dayInMilliseconds) return [retainedEvent];
    retainedEvent = { ...retainedEvent };
    delete retainedEvent.frame;
    return [retainedEvent];
  });
}

export function applyObservationEventRetention(settings: ObservationRetentionSettings): boolean {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return true;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isObservationEvent)) return false;
    const retained = pruneExpiredObservationEvents(parsed, settings);
    return !hasExpiredData(parsed, retained) || saveObservationEvents(retained);
  } catch {
    return false;
  }
}

function hasExpiredData(events: ObservationEvent[], retained: ObservationEvent[]): boolean {
  return events.length !== retained.length || events.some((event, index) =>
    event.id !== retained[index]?.id || event.frame !== retained[index]?.frame);
}

export function saveObservationEvents(events: ObservationEvent[]): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(events));
    return true;
  } catch {
    return false;
  }
}

export function resetObservationEvents(): void {
  window.localStorage.removeItem(storageKey);
}
