import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";

const types: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const [dir = new URL("./site/dist", import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), port = "4321"] = process.argv.slice(2);

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  try {
    const file = path.endsWith("/") ? `${path}index.html` : path;
    if (path.includes("..")) throw new Error("outside");
    const body = await readFile(`${dir}${file}`);
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(Number(port));
