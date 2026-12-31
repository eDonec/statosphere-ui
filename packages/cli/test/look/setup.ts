import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { SITES } from "./pages.ts";
import { makeSites } from "./sites.ts";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

async function serve(folder: string) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const file = path.join(folder, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : "");
    const body = await readFile(file).catch(() => undefined);
    response.writeHead(body ? 200 : 404, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
    response.end(body);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return server;
}

export default async function setup() {
  const kept = process.env.LOOK_FOLDER;
  const folder = kept ?? path.join(os.tmpdir(), `stato-ui-look-${process.pid}`);
  if (!kept || !existsSync(folder)) {
    await makeSites(folder);
  }
  const servers: Server[] = [];
  for (const name of Object.keys(SITES).flatMap((site) => [site, `${site}-package`])) {
    const server = await serve(path.join(folder, name, "dist"));
    process.env[`LOOK_${name}`] = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    servers.push(server);
  }
  return async () => {
    for (const server of servers) {
      server.close();
      server.closeAllConnections();
    }
    if (!kept) {
      await rm(folder, { recursive: true, force: true });
    }
  };
}
