import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const CLIENT_DIR = join(import.meta.dirname, "dist", "client");

// MIME types for static files
const MIME = {
  ".js": "application/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// Import the TanStack SSR fetch handler
const handlerMod = await import("./dist/server/server.js");
const ssrFetch =
  handlerMod.default?.fetch || handlerMod.fetch || handlerMod.default;

const server = createServer(async (req, res) => {
  try {
    // Build full URL for SSR handler
    const host = req.headers.host || "localhost";
    const url = `http://${host}${req.url}`;

    // First try SSR handler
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

    // If SSR returned 404 for a GET, try serving static file
    if (webRes.status === 404 && req.method === "GET") {
      const staticFile = serveStatic(req.url);
      if (staticFile) {
        res.writeHead(200, staticFile.headers);
        res.end(staticFile.body);
        return;
      }
    }

    // Forward SSR response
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

function serveStatic(pathname) {
  // Remove query string
  const cleanPath = pathname.split("?")[0];
  const filePath = join(CLIENT_DIR, cleanPath);

  if (!existsSync(filePath)) return null;

  const ext = extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";

  return {
    body: readFileSync(filePath),
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  };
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
