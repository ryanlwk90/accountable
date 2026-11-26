// Mobile proxy: forwards requests from 0.0.0.0:5174 to 127.0.0.1:5173
// with Host set to localhost:5173, enabling local-network access (e.g. mobile testing).

import http from "node:http";

const TARGET_HOST = "127.0.0.1";
const TARGET_PORT = Number(process.env.ACCOUNTABLE_WEB_PORT ?? 5173);
const PROXY_PORT = Number(process.env.ACCOUNTABLE_MOBILE_PORT ?? 5174);

const server = http.createServer((req, res) => {
  // Handle client disconnects gracefully without crashing
  req.on("error", () => {
    // Client aborted or socket reset
  });

  res.on("error", () => {
    // Client connection closed while sending response
  });

  const options = {
    hostname: TARGET_HOST,
    port: TARGET_PORT,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: `localhost:${TARGET_PORT}`,
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    proxyRes.on("error", () => {
      // Upstream socket reset
    });

    if (!res.headersSent) {
      res.writeHead(proxyRes.statusCode ?? 200, proxyRes.headers);
    }
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on("error", (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "text/plain" });
      res.end("Proxy error: " + err.message);
    }
  });

  req.pipe(proxyReq, { end: true });
});

// Handle socket errors before HTTP parsing finishes
server.on("clientError", (_err, socket) => {
  if (socket.writable) {
    socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
  }
  socket.destroy();
});

// Handle WebSocket upgrades (Vite HMR)
server.on("upgrade", (req, socket) => {
  socket.on("error", () => {
    // Client disconnected from websocket
  });

  const proxyReq = http.request({
    hostname: TARGET_HOST,
    port: TARGET_PORT,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: `localhost:${TARGET_PORT}`,
    },
  });

  proxyReq.on("upgrade", (proxyRes, proxySocket, proxyHead) => {
    proxySocket.on("error", () => {
      socket.destroy();
    });

    socket.write(
      `HTTP/${proxyRes.httpVersion} ${proxyRes.statusCode} ${proxyRes.statusMessage}\r\n` +
        Object.entries(proxyRes.headers)
          .map(([k, v]) => `${k}: ${v}`)
          .join("\r\n") +
        "\r\n\r\n",
    );

    if (proxyHead && proxyHead.length) {
      socket.write(proxyHead);
    }

    proxySocket.pipe(socket);
    socket.pipe(proxySocket);
  });

  proxyReq.on("error", () => {
    socket.destroy();
  });

  proxyReq.end();
});

// Catch any unhandled socket error to keep the proxy daemon running
process.on("uncaughtException", (err) => {
  if (err && (err.code === "ECONNRESET" || err.code === "EPIPE")) {
    return; // Ignore benign client disconnects
  }
  console.error("Proxy error:", err);
});

server.listen(PROXY_PORT, "0.0.0.0", () => {
  console.log(`Mobile proxy listening on 0.0.0.0:${PROXY_PORT} -> ${TARGET_HOST}:${TARGET_PORT}`);
});
