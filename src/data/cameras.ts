import type { Camera } from "../domain/camera";

const storageKey = "kitchen-monitoring.cameras.v1";

export const sampleCameras: Camera[] = [
  {
    id: "cam-03",
    name: "Prep line · CAM-03",
    streamAddress: "rtsp://camera.local/prep-line",
    areaId: "area-sixth-floor",
    connectionStatus: "Online",
    lastFrameAt: "2026-12-11T06:42:18Z",
  },
  {
    id: "cam-01",
    name: "Hot line · CAM-01",
    streamAddress: "rtsp://camera.local/hot-line",
    areaId: "area-sixth-floor",
    connectionStatus: "Offline",
    lastFrameAt: "2026-12-11T06:30:03Z",
  },
];

function isCamera(value: unknown): value is Camera {
  if (!value || typeof value !== "object") return false;
  const camera = value as Partial<Camera>;
  return typeof camera.id === "string" && typeof camera.name === "string" &&
    typeof camera.streamAddress === "string" && typeof camera.areaId === "string" &&
    (camera.connectionStatus === "Online" || camera.connectionStatus === "Offline") &&
    (camera.lastFrameAt === undefined || typeof camera.lastFrameAt === "string") &&
    isSafeStreamAddress(camera.streamAddress);
}

export function loadCameras(): Camera[] {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return sampleCameras;
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      window.localStorage.removeItem(storageKey);
      return sampleCameras;
    }
    const safeCameras = parsed.filter(isCamera);
    if (safeCameras.length !== parsed.length) window.localStorage.setItem(storageKey, JSON.stringify(safeCameras));
    return safeCameras;
  } catch {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      return sampleCameras;
    }
    return sampleCameras;
  }
}

export function saveCameras(cameras: Camera[]): boolean {
  if (!cameras.every((camera) => isSafeStreamAddress(camera.streamAddress))) return false;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(cameras));
    return true;
  } catch {
    return false;
  }
}

export function isSafeStreamAddress(value: string): boolean {
  try {
    const address = new URL(value);
    return ["http:", "https:", "rtsp:", "rtsps:"].includes(address.protocol) && Boolean(address.hostname) &&
      !address.username && !address.password && !value.includes("?") && !value.includes("#");
  } catch {
    return false;
  }
}
