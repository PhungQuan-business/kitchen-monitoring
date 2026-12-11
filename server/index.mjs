import { createServer } from "node:http";
import { testCameraAddress } from "./camera-connector.mjs";

const port = Number(process.env.CAMERA_CONNECTOR_PORT) || 4174;

function isLocalDevelopmentOrigin(value) {
  try {
    const origin = new URL(value);
    return origin.protocol === "http:" && ["localhost", "127.0.0.1"].includes(origin.hostname);
  } catch {
    return false;
  }
}

const server = createServer(async (request, response) => {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "POST" || request.url !== "/api/cameras/test") {
    response.writeHead(404).end(JSON.stringify({ message: "Not found." }));
    return;
  }
  if (!isLocalDevelopmentOrigin(request.headers.origin) ||
      !request.headers["content-type"]?.startsWith("application/json")) {
    response.writeHead(403).end(JSON.stringify({ message: "Local development requests only." }));
    return;
  }

  let body = "";
  request.on("data", (chunk) => {
    body += chunk;
    if (body.length > 4096) request.destroy();
  });
  request.on("end", async () => {
    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      response.writeHead(400).end(JSON.stringify({ message: "Invalid request." }));
      return;
    }

    if (typeof payload?.streamAddress !== "string") {
      response.writeHead(400).end(JSON.stringify({ message: "Invalid request." }));
      return;
    }
    const result = await testCameraAddress(payload.streamAddress);
    response.writeHead(200).end(JSON.stringify(result));
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Camera connector listening on http://127.0.0.1:${port}`);
});
