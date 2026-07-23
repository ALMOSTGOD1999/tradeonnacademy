import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const CLIENT_DIR = join(import.meta.dirname, "dist", "client");

// MIME types for static files
const MIME = {
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".json": "application/json",
};

// Import the TanStack SSR fetch handler
const handlerMod = await import("./dist/server/server.js");
const ssrFetch =
  handlerMod.default?.fetch || handlerMod.fetch || handlerMod.default;

const server = createServer(async (req, res) => {
  try {
    const urlPath = (req.url || "/").split("?")[0];

    // --- Serve static assets FIRST (before SSR) ---
    if (req.method === "GET") {
      const staticFile = serveStatic(urlPath);
      if (staticFile) {
        res.writeHead(200, staticFile.headers);
        res.end(staticFile.body);
        return;
      }
    }

    // --- SSR fallback ---
    const host = req.headers.host || "localhost";
    const url = `http://${host}${req.url}`;

    const body =
      req.method !== "GET" && req.method !== "HEAD"
        ? await readBody(req)
        : undefined;

    const webReq = new Request(url, {
      method: req.method,
      headers: req.headers,
      body,
    });

    const webRes = await ssrFetch(webReq);

    const headers = {};
    webRes.headers.forEach((v, k) => (headers[k] = v));
    res.writeHead(webRes.status, headers);

    if (webRes.body) {
      for await (const chunk of webRes.body) {
        res.write(chunk);
      }
    }
    res.end();
  } catch (err) {
    console.error(err);
    res.writeHead(500);
    res.end("Internal Server Error");
  }
});

function serveStatic(urlPath) {
  // Try multiple possible locations for the file
  const candidates = [
    join(CLIENT_DIR, urlPath), // e.g. dist/client/assets/foo.js
    join(CLIENT_DIR, "_build", urlPath), // e.g. dist/client/_build/assets/foo.js
  ];

  for (const filePath of candidates) {
    // Security: prevent path traversal
    const resolved = filePath.replace(/\\/g, "/");
    const clientRoot = CLIENT_DIR.replace(/\\/g, "/");
    if (!resolved.startsWith(clientRoot)) continue;

    if (!existsSync(filePath)) continue;

    try {
      const stat = statSync(filePath);
      if (!stat.isFile()) continue;

      const ext = extname(filePath).toLowerCase();
      const contentType = MIME[ext] || "application/octet-stream";

      return {
        body: readFileSync(filePath),
        headers: {
          "Content-Type": contentType,
          "Cache-Control":
            ext === ".html"
              ? "no-cache"
              : "public, max-age=31536000, immutable",
        },
      };
    } catch {
      continue;
    }
  }

  return null;
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
  });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
