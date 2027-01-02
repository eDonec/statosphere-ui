import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { promisify } from "node:util";

const NPM = "https://registry.npmjs.org";
const run = promisify(execFile);

export async function serveRegistry(folder: string) {
  return listen(async (request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const file = path.join(folder, decodeURIComponent(pathname).replace(/^\/r\//, "/"));
    try {
      const body = await readFile(file);
      response.writeHead(200, { "content-type": "application/json" }).end(body);
    } catch {
      response.writeHead(404, { "content-type": "application/json" }).end(JSON.stringify({ error: "Not found" }));
    }
  });
}

export async function serveNpm(packages: string[], folder: string) {
  await mkdir(folder, { recursive: true });
  const published = new Date().toISOString();
  const packed = new Map<string, { manifest: Record<string, unknown>; tarball: Buffer }>();
  for (const source of packages) {
    const { stdout } = await run("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", `"${folder}"`], {
      cwd: source,
      shell: true,
    });
    const [{ filename }] = JSON.parse(stdout) as [{ filename: string }];
    const manifest = JSON.parse(await readFile(path.join(source, "package.json"), "utf8")) as Record<string, unknown>;
    packed.set(manifest.name as string, { manifest, tarball: await readFile(path.join(folder, filename)) });
  }

  return listen((request, response) => {
    const name = decodeURIComponent((request.url ?? "/").slice(1).split("?")[0]);
    const tarball = [...packed].find(([key]) => name === `${key}.tgz`);
    if (tarball) {
      response.writeHead(200, { "content-type": "application/octet-stream" }).end(tarball[1].tarball);
      return;
    }
    const known = packed.get(name);
    if (!known) {
      response.writeHead(302, { location: `${NPM}${request.url}` }).end();
      return;
    }
    const version = known.manifest.version as string;
    const integrity = `sha512-${createHash("sha512").update(known.tarball).digest("base64")}`;
    response.writeHead(200, { "content-type": "application/json" }).end(
      JSON.stringify({
        name,
        "dist-tags": { latest: version },
        time: { created: published, modified: published, [version]: published },
        versions: {
          [version]: {
            ...known.manifest,
            dist: { tarball: `http://${request.headers.host}/${name}.tgz`, integrity },
          },
        },
      }),
    );
  });
}

async function listen(handler: RequestListener) {
  const server: Server = createServer(handler);
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () =>
      new Promise<void>((done) => {
        server.close(() => done());
        server.closeAllConnections();
      }),
  };
}
