// Runs the game at http://localhost:4173 with the same security headers as the live site.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const headers = Object.fromEntries(JSON.parse(await readFile("vercel.json", "utf8")).headers[0].headers.map((h) => [h.key, h.value]));
delete headers["Strict-Transport-Security"];
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff": "font/woff", ".txt": "text/plain" };
const port = Number(process.env.PORT) || 4173;
createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\.])+/, "");
  try { const file = path || "index.html", body = await readFile(join("public", file)); res.writeHead(200, { ...headers, "Content-Type": types[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" }); res.end(body); } catch { res.writeHead(404, headers); res.end("Not found"); }
}).listen(port, () => console.log(`Star Adventure: http://localhost:${port}`));
