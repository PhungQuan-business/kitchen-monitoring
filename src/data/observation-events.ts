import type { ObservationEvent } from "../domain/observation-event";

const storageKey = "kitchen-monitoring.observation-events.v1";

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
    requirement: "Mask",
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
    requirement: "Hair cover",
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
    typeof event.requirement === "string" &&
    typeof event.originalLabel === "string" &&
    typeof event.currentLabel === "string"
  );
}

export function loadObservationEvents(): ObservationEvent[] {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return sampleEvents;
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.every(isObservationEvent)
      ? parsed
      : sampleEvents;
  } catch {
    return sampleEvents;
  }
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
