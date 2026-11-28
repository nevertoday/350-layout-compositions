#!/usr/bin/env node
// Serve site/dist the way the Workers static-assets deploy does (wrangler.jsonc): /x/ → x/index.html,
// /x → 307 to /x/ when x/ is a directory, a missing path → the nearest <locale>/404.html with status 404.
//   node serve.mjs <dist> <port>     listens on 127.0.0.1 only; started by verify.mjs start
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const [dist, port] = process.argv.slice(2);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".ico": "image/x-icon", ".zip": "application/zip" };
const send = (res, status, file) => { res.writeHead(status, { "content-type": TYPES[extname(file)] || "application/octet-stream" }); createReadStream(file).pipe(res); };
createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(dist, normalize(path).replace(/^(\.\.[/\\])+/, ""));
  if (existsSync(file) && statSync(file).isFile()) return send(res, 200, file);
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) { res.writeHead(307, { location: path + "/" }); return res.end(); }
    if (existsSync(join(file, "index.html"))) return send(res, 200, join(file, "index.html"));
  }
  const parts = path.split("/").filter(Boolean);
  for (let n = parts.length; n >= 0; n--) {
    const nf = join(dist, ...parts.slice(0, n), "404.html");
    if (existsSync(nf)) return send(res, 404, nf);
  }
  res.writeHead(404).end("not found");
}).listen(Number(port), "127.0.0.1", () => console.log(`serving ${dist} at http://127.0.0.1:${port}/`));
