import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { extname } from "node:path";
import { gzipSync } from "node:zlib";

const types: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json" };

export interface Served {
  address: string;
  stop: () => void;
}

export async function serve(folder: string): Promise<Served> {
  const files = new Map<string, { type: string; body: Buffer }>();
  for (const path of readdirSync(folder, { recursive: true, encoding: "utf8" })) {
    if (!statSync(`${folder}/${path}`).isFile()) continue;
    files.set(`/${path.replace(/index\.html$/, "")}`, { type: types[extname(path)] ?? "application/octet-stream", body: gzipSync(readFileSync(`${folder}/${path}`)) });
  }
  const server: Server = createServer((request, response) => {
    const file = files.get(new URL(request.url ?? "/", "http://localhost").pathname);
    if (!file) return void response.writeHead(404, { "content-length": "0" }).end();
    response.writeHead(200, { "content-type": file.type, "content-encoding": "gzip", "content-length": String(file.body.length), "cache-control": "no-store" }).end(file.body);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return {
    address: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    stop: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}

export const isBuilt = (folder: string): boolean => existsSync(folder);
