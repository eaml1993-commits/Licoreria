// Sirve la carpeta `out` como lo hace GitHub Pages, también con el prefijo del repositorio.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const root = path.resolve("out");
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const port = Number(process.env.PORT ?? 3000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".json": "application/json" };
const isFile = (f) => statSync(f, { throwIfNoEntry: false })?.isFile();

createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch { return res.writeHead(400).end(); }
  let file = url.startsWith(`${base}/`) ? path.join(root, url.slice(base.length)) : "";
  if (file && !isFile(file)) file = path.join(file, "index.html");
  const found = file.startsWith(root + path.sep) && isFile(file);
  if (!found) file = path.join(root, "404.html");
  res.writeHead(found ? 200 : 404, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
