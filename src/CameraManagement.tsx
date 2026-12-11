import { useState } from "react";
import type { FormEvent } from "react";
import { loadCameras, saveCameras, isSafeStreamAddress } from "./data/cameras";
import { loadKitchenAreas, saveKitchenAreas } from "./data/kitchen-areas";
import { testCameraConnection } from "./data/camera-connector";
import type { Camera } from "./domain/camera";

function formatLastFrame(value?: string): string {
  if (!value) return "No frames received yet";
  return `Last frame · ${new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))}`;
}

export function CameraManagement({ isAdmin }: { isAdmin: boolean }) {
  // shortcut: previews remain sample images until live browser playback is added.
  const [areas, setAreas] = useState(loadKitchenAreas);
  const [cameras, setCameras] = useState(loadCameras);
  const [areaName, setAreaName] = useState("");
  const [cameraName, setCameraName] = useState("");
  const [streamAddress, setStreamAddress] = useState("");
  const [cameraAreaId, setCameraAreaId] = useState(areas[0]?.id ?? "");
  const [feedback, setFeedback] = useState("");
  const [previewCameraId, setPreviewCameraId] = useState<string | null>(null);
  const [testingCameraId, setTestingCameraId] = useState<string | null>(null);
  const [connectionResults, setConnectionResults] = useState<Record<string, string>>({});

  const previewCamera = cameras.find((camera) => camera.id === previewCameraId) ?? null;

  function addKitchenArea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = areaName.trim();
    if (!isAdmin || !name) return;
    if (areas.some((area) => area.name.toLowerCase() === name.toLowerCase())) {
      setFeedback("A Kitchen Area with that name already exists.");
      return;
    }

    const nextArea = { id: `area-${crypto.randomUUID()}`, name };
    const nextAreas = [...areas, nextArea];
    if (!saveKitchenAreas(nextAreas)) {
      setFeedback("Could not save the Kitchen Area in this browser.");
      return;
    }
    setAreas(nextAreas);
    setAreaName("");
    setCameraAreaId((currentAreaId) => currentAreaId || nextArea.id);
    setFeedback("Kitchen Area added.");
  }

  function addCamera(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = cameraName.trim();
    if (!isAdmin || !name || !cameraAreaId) return;
    if (!isSafeStreamAddress(streamAddress.trim())) {
      setStreamAddress("");
      setFeedback("Invalid stream address. Remove credentials, query strings, or fragments; this browser prototype cannot store them securely.");
      return;
    }

    const nextCamera: Camera = {
      id: `camera-${crypto.randomUUID()}`,
      name,
      streamAddress: streamAddress.trim(),
      areaId: cameraAreaId,
      connectionStatus: "Offline",
    };
    const nextCameras = [...cameras, nextCamera];
    if (!saveCameras(nextCameras)) {
      setFeedback("Could not save the Camera in this browser.");
      return;
    }
    setCameras(nextCameras);
    setCameraName("");
    setStreamAddress("");
    setFeedback("Camera added. Test its connection to check whether the stream is reachable.");
  }

  function assignCamera(camera: Camera, areaId: string) {
    if (!isAdmin || !areas.some((area) => area.id === areaId)) return;
    const nextCameras = cameras.map((item) => item.id === camera.id ? { ...item, areaId } : item);
    setCameras(nextCameras);
    setFeedback(saveCameras(nextCameras) ? `${camera.name} assigned to ${areas.find((area) => area.id === areaId)?.name}.` : "Could not save this Camera assignment in this browser.");
  }

  async function testConnection(camera: Camera) {
    setTestingCameraId(camera.id);
    setConnectionResults((results) => ({ ...results, [camera.id]: "Testing connection…" }));
    const result = await testCameraConnection(camera.streamAddress);
    setTestingCameraId(null);
    setConnectionResults((results) => ({ ...results, [camera.id]: result.message }));
    const nextCameras = cameras.map((item) => item.id === camera.id
      ? { ...item, connectionStatus: result.connected ? "Online" as const : "Offline" as const }
      : item);
    setCameras(nextCameras);
    if (!saveCameras(nextCameras)) setFeedback("Could not save this Camera status in this browser.");
  }

  return (
    <div className="page-content camera-management-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> KITCHEN MONITORING</div>
          <h1>Kitchen Areas &amp; Cameras</h1>
          <p className="page-subtitle">Organize Kitchen Areas and check whether Camera streams are reachable.</p>
        </div>
        <span className="date-stamp"><span className="status-dot amber" /> Connection checks</span>
      </div>

      {feedback && <p className={`camera-feedback ${feedback.startsWith("Could") || feedback.startsWith("Invalid") || feedback.startsWith("A Kitchen") ? "error" : "success"}`} role="status" aria-label="Camera management feedback">{feedback}</p>}

      {isAdmin && <section className="camera-admin-forms" aria-label="Camera administration">
        <form className="camera-admin-card" onSubmit={addKitchenArea}>
          <div><h2>Add Kitchen Area</h2><p>Create a named area for organizing Cameras.</p></div>
          <label htmlFor="new-kitchen-area">Kitchen Area name</label>
          <input id="new-kitchen-area" aria-label="Kitchen Area name" value={areaName} onChange={(event) => setAreaName(event.target.value)} required />
          <button className="save-correction" type="submit">Add Kitchen Area</button>
        </form>
        <form className="camera-admin-card" onSubmit={addCamera}>
          <div><h2>Add Camera</h2><p>Use an HTTP/API or RTSP address without credentials or tokens. The connector checks reachability only.</p></div>
          <label htmlFor="new-camera-name">Camera name</label>
          <input id="new-camera-name" aria-label="Camera name" value={cameraName} onChange={(event) => setCameraName(event.target.value)} required />
          <label htmlFor="stream-address">Stream address</label>
          <input id="stream-address" aria-label="Stream address" type="password" autoComplete="off" value={streamAddress} onChange={(event) => setStreamAddress(event.target.value)} required />
          <p className="camera-form-hint">For a connection test, use a public HTTP endpoint, RTSP test stream, or reachable Camera on your network.</p>
          <label htmlFor="camera-kitchen-area">Kitchen Area</label>
          <select id="camera-kitchen-area" aria-label="Camera Kitchen Area" value={cameraAreaId} onChange={(event) => setCameraAreaId(event.target.value)} required>
            {areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
          </select>
          <button className="save-correction" type="submit" disabled={!areas.length}>Add Camera</button>
        </form>
      </section>}

      <section className="camera-section" aria-label="Kitchen Areas">
        <div className="camera-section-heading"><div><h2>Kitchen Areas</h2><p>Areas currently configured in this workspace</p></div><span className="count-pill">{areas.length} areas</span></div>
        <div className="kitchen-area-grid">
          {areas.map((area) => <article className="kitchen-area-card" key={area.id} aria-label={`Kitchen Area ${area.name}`}>
            <span className="area-marker"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></svg></span>
            <div><h3>{area.name}</h3><p>{cameras.filter((camera) => camera.areaId === area.id).length} Cameras assigned</p></div>
          </article>)}
          {areas.length === 0 && <p className="camera-empty-state">No Kitchen Areas have been added yet.</p>}
        </div>
      </section>

      <section className="camera-section" aria-label="Cameras">
        <div className="camera-section-heading"><div><h2>Cameras</h2><p>Test stream reachability; live video and Model assessments are not connected.</p></div><span className="count-pill">{cameras.length} cameras</span></div>
        <div className="camera-grid">
          {cameras.map((camera) => {
            const area = areas.find((item) => item.id === camera.areaId);
            return <article className="camera-card" key={camera.id} aria-label={`Camera ${camera.name}`}>
              <div className="camera-card-heading"><span className="camera-glyph"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h3l1.5-2h8L18 7h2v12H4z" /><circle cx="12" cy="13" r="3.5" /></svg></span><div><h3>{camera.name}</h3><p>{area?.name ?? "Unassigned Kitchen Area"}</p></div><span className={`connection-badge connection-${camera.connectionStatus.toLowerCase()}`}><span className="badge-dot" />{camera.connectionStatus}</span></div>
              <div className="camera-card-meta"><span>Last frame</span><strong>{camera.lastFrameAt ? formatLastFrame(camera.lastFrameAt).replace("Last frame · ", "") : "No frames received yet"}</strong></div>
              {isAdmin ? <label className="camera-assignment">Assign to Kitchen Area<select aria-label={`Kitchen Area for ${camera.name}`} value={camera.areaId} onChange={(event) => assignCamera(camera, event.target.value)}>{areas.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label> : <p className="camera-assignment-readonly"><span>Kitchen Area</span><strong>{area?.name ?? "Unassigned"}</strong></p>}
              {isAdmin && <button className="camera-preview-button" type="button" onClick={() => void testConnection(camera)} disabled={testingCameraId !== null}>{testingCameraId === camera.id ? "Testing…" : `Test connection · ${camera.name}`}</button>}
              {connectionResults[camera.id] && <p className="camera-connection-result" role="status">{connectionResults[camera.id]}</p>}
              <button className="camera-preview-button" type="button" onClick={() => setPreviewCameraId(camera.id)}>Preview {camera.name}</button>
            </article>;
          })}
          {cameras.length === 0 && <p className="camera-empty-state">No Cameras have been added to this workspace.</p>}
        </div>
      </section>

      {previewCamera && <section className="camera-preview" aria-label="Camera connection preview">
        <div className="camera-section-heading"><div><h2>Connection preview</h2><p>{previewCamera.name} · {areas.find((area) => area.id === previewCamera.areaId)?.name ?? "Unassigned Kitchen Area"}</p></div><button className="icon-button" type="button" aria-label="Close camera preview" onClick={() => setPreviewCameraId(null)}>×</button></div>
        {previewCamera.connectionStatus === "Online" ? <figure className="sample-camera-frame"><img src="/frames/kitchen-cam-03.svg" alt="Sample camera frame, not live video" /><figcaption>Sample frame · Live video requires a configured camera service.</figcaption></figure> : <div className="camera-offline-preview"><span className="connection-badge connection-offline"><span className="badge-dot" />Offline</span><strong>No live frames are available</strong><span>{formatLastFrame(previewCamera.lastFrameAt)}</span></div>}
      </section>}
    </div>
  );
}
