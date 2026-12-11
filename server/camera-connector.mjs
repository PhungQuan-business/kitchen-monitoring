import net from "node:net";
import tls from "node:tls";

const timeoutMs = 5000;

export function isSafeCameraAddress(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:", "rtsp:", "rtsps:"].includes(url.protocol) && Boolean(url.hostname) &&
      !url.username && !url.password && !url.search && !url.hash &&
      !/[\r\n]/.test(value);
  } catch {
    return false;
  }
}

function requestRtsp(url, method, cseq) {
  return new Promise((resolve, reject) => {
    const port = Number(url.port) || (url.protocol === "rtsps:" ? 322 : 554);
    const socket = url.protocol === "rtsps:"
      ? tls.connect({ host: url.hostname, port, servername: url.hostname })
      : net.connect({ host: url.hostname, port });
    let response = "";
    const timeout = setTimeout(() => socket.destroy(new Error("Connection timed out")), timeoutMs);

    function finish(error, value) {
      clearTimeout(timeout);
      socket.destroy();
      if (error) reject(error);
      else resolve(value);
    }

    socket.once("error", (error) => finish(error));
    socket.once(url.protocol === "rtsps:" ? "secureConnect" : "connect", () => {
      socket.write(`${method} ${url.href} RTSP/1.0\r\nCSeq: ${cseq}\r\nAccept: application/sdp\r\nConnection: close\r\n\r\n`);
    });
    socket.on("data", (chunk) => {
      response += chunk.toString("latin1");
      const headerEnd = response.indexOf("\r\n\r\n");
      if (headerEnd < 0) return;
      const status = response.slice(0, headerEnd).match(/^RTSP\/1\.0 (\d{3})/m);
      if (!status) return finish(new Error("Invalid RTSP response"));
      finish(undefined, Number(status[1]));
    });
  });
}

export async function testCameraAddress(value) {
  if (!isSafeCameraAddress(value)) return { connected: false, message: "Enter a valid HTTP or RTSP address without credentials or tokens." };

  const url = new URL(value);
  if (["http:", "https:"].includes(url.protocol)) return testHttpConnection(url);

  try {
    const optionsStatus = await requestRtsp(url, "OPTIONS", 1);
    if (optionsStatus === 401 || optionsStatus === 403) {
      return { connected: false, message: "The Camera requires authentication. Credential storage is not supported yet." };
    }
    if (optionsStatus < 200 || optionsStatus >= 300) {
      return { connected: false, message: `Camera replied with RTSP status ${optionsStatus}.` };
    }

    const describeStatus = await requestRtsp(url, "DESCRIBE", 2);
    if (describeStatus === 401 || describeStatus === 403) {
      return { connected: false, message: "The Camera requires authentication. Credential storage is not supported yet." };
    }
    if (describeStatus < 200 || describeStatus >= 300) {
      return { connected: false, message: `Stream path replied with RTSP status ${describeStatus}.` };
    }
    return { connected: true, message: "RTSP stream is reachable." };
  } catch {
    return { connected: false, message: "Could not connect to the RTSP stream. Check the address and network access." };
  }
}

async function testHttpConnection(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let response = await fetch(url, { method: "HEAD", redirect: "manual", signal: controller.signal });
    if (response.status === 405 || response.status === 501) {
      response = await fetch(url, {
        headers: { Range: "bytes=0-0" },
        redirect: "manual",
        signal: controller.signal,
      });
      await response.body?.cancel();
    }
    if (response.status >= 200 && response.status < 300) {
      return { connected: true, message: `HTTP endpoint is reachable (status ${response.status}).` };
    }
    if (response.status === 401 || response.status === 403) {
      return { connected: false, message: "The endpoint requires authentication. Credential storage is not supported yet." };
    }
    return { connected: false, message: `HTTP endpoint replied with status ${response.status}.` };
  } catch {
    return { connected: false, message: "Could not connect to the HTTP endpoint. Check the address and network access." };
  } finally {
    clearTimeout(timeout);
  }
}
