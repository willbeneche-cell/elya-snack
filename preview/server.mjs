import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const root = path.resolve(import.meta.dirname, ".."); const dist = path.join(root, "preview", "dist"); const pub = path.join(root, "public");
const types = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml" };
http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  for (const dir of [dist, pub]) { const f = path.join(dir, url); if (f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" }); return fs.createReadStream(f).pipe(res); } }
  res.writeHead(200, { "content-type": "text/html" }); fs.createReadStream(path.join(dist, "index.html")).pipe(res);
}).listen(Number(process.env.PORT ?? 4173), () => console.log("preview on", process.env.PORT ?? 4173));
