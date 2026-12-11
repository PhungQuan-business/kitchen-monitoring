export type CameraConnectionTest = {
  connected: boolean;
  message: string;
};

export async function testCameraConnection(streamAddress: string): Promise<CameraConnectionTest> {
  try {
    const response = await fetch("/api/cameras/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ streamAddress }),
    });
    if (!response.ok) return { connected: false, message: "Camera connector is unavailable." };
    const result: unknown = await response.json();
    if (result && typeof result === "object" &&
      typeof (result as CameraConnectionTest).connected === "boolean" &&
      typeof (result as CameraConnectionTest).message === "string") {
      return result as CameraConnectionTest;
    }
    return { connected: false, message: "Camera connector returned an invalid response." };
  } catch {
    return { connected: false, message: "Camera connector is unavailable. Start it with npm run dev:connector." };
  }
}
