import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { ITEMS } from "./js/data.js";
import { getCatalog } from "./js/season-fetch.js";
import snapshot from "./data/season.json" with { type: "json" };

const root = fileURLToPath(new URL("./", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function fileFor(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const rel = decoded === "/" ? "/index.html" : decoded;
  const full = normalize(join(root, rel));
  const base = root.endsWith("/") ? root : `${root}/`;
  if (full !== root && !full.startsWith(base)) return null;
  return full;
}

const port = Number(process.env.PORT || 8765);
createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  if (url.pathname === "/api/season") {
    try {
      const catalog = await getCatalog({
        fresh: url.searchParams.get("fresh") === "1",
        names: ITEMS.map((item) => ({ name: item.name, en: item.en })),
      });
      const body = JSON.stringify(catalog);
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(body);
    } catch {
      const body = JSON.stringify({ ...snapshot, stale: true });
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(body);
    }
    return;
  }
  const path = fileFor(url.pathname);
  if (!path) {
    res.writeHead(400);
    res.end();
    return;
  }
  try {
    const body = await readFile(path);
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(port, "127.0.0.1");
