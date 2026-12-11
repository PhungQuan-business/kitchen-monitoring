export type CameraConnectionStatus = "Online" | "Offline";

export type Camera = {
  id: string;
  name: string;
  streamAddress: string;
  areaId: string;
  connectionStatus: CameraConnectionStatus;
  lastFrameAt?: string;
};
