import type { KitchenArea } from "../domain/kitchen-area";

const storageKey = "kitchen-monitoring.kitchen-areas.v1";

export const sampleKitchenAreas: KitchenArea[] = [
  { id: "area-sixth-floor", name: "6th floor kitchen" },
  { id: "area-main-prep", name: "Main preparation kitchen" },
];

function isKitchenArea(value: unknown): value is KitchenArea {
  if (!value || typeof value !== "object") return false;
  const area = value as Partial<KitchenArea>;
  return typeof area.id === "string" && typeof area.name === "string";
}

export function loadKitchenAreas(): KitchenArea[] {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return sampleKitchenAreas;
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.every(isKitchenArea) ? parsed : sampleKitchenAreas;
  } catch {
    return sampleKitchenAreas;
  }
}

export function saveKitchenAreas(areas: KitchenArea[]): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(areas));
    return true;
  } catch {
    return false;
  }
}
