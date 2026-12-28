import { SocksClient, type SocksProxy } from "socks";
import { Agent, type Dispatcher, EnvHttpProxyAgent } from "undici";

const HTTP_PROXY_ENV_VARS = ["HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"] as const;

const ALL_PROXY_ENV_VARS = ["ALL_PROXY", "all_proxy"] as const;

const SOCKS_VERSION_BY_SCHEME: Record<string, SocksProxy["type"]> = {
  "socks:": 5,
  "socks4:": 4,
  "socks4a:": 4,
  "socks5:": 5,
  "socks5h:": 5,
};

function parseSocksUrl(value: string): SocksProxy | undefined {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return undefined;
  }
  const type = SOCKS_VERSION_BY_SCHEME[url.protocol];
  if (!type) return undefined;
  const port = Number(url.port) || 1080;
  return {
    host: url.hostname,
    port,
    type,
    ...(url.username ? { userId: decodeURIComponent(url.username) } : undefined),
    ...(url.password ? { password: decodeURIComponent(url.password) } : undefined),
  };
}

function createSocksAgent(proxy: SocksProxy): Agent {
  return new Agent({
    connect: (opts, callback) => {
      SocksClient.createConnection({
        proxy,
        command: "connect",
        destination: {
          host: opts.hostname ?? "",
          port: Number(opts.port),
        },
      })
        .then(({ socket }) => callback(null, socket))
        .catch((err: Error) => callback(err, null));
    },
  });
}

export function createProxyDispatcher(env: NodeJS.ProcessEnv = process.env): Dispatcher | undefined {
  for (const name of ALL_PROXY_ENV_VARS) {
    const value = env[name];
    if (!value) continue;
    const socks = parseSocksUrl(value);
    if (socks) return createSocksAgent(socks);
  }

  const hasHttpProxy = HTTP_PROXY_ENV_VARS.some((name) => env[name]);
  return hasHttpProxy ? new EnvHttpProxyAgent() : undefined;
}
