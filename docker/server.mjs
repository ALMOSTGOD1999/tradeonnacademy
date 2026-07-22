import { createServer } from "node:http";

// Import the TanStack Start server entry (exports a fetch handler)
const { default: handler } = await import("./dist/server/server.js");
const fetch = handler.fetch || handler.default?.fetch || handler;

const server = createServer(async (req, res) => {
  const url = `http://${req.headers.host}${req.url}`;
  const body = req.method !== "GET" && req.method !== "HEAD"
    ? await readBody(req)
    : undefined;

  const webReq = new Request(url, {
    method: req.method,
    headers: req.headers,
    body,
  });

  const webRes = await fetch(webReq);

  res.writeHead(webRes.status, Object.fromEntries(webRes.headers));
  if (webRes.body) {
    for await (const chunk of webRes.body) {
      res.write(chunk);
    }
  }
  res.end();
});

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
