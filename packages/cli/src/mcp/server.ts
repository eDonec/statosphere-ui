import { createInterface } from "node:readline";
import { z } from "../schema/z.ts";

const STATELESS_VERSION = "2026-07-28";
const SESSION_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05", "2024-10-07"];
const VERSION_KEY = "io.modelcontextprotocol/protocolVersion";
const SERVER_KEY = "io.modelcontextprotocol/serverInfo";

const LEVELS = ["debug", "info", "notice", "warning", "error", "critical", "alert", "emergency"];

const ERROR = { parse: -32700, request: -32600, method: -32601, params: -32602, internal: -32603, version: -32022 };

export interface ToolResult {
  content: { type: "text"; text: string }[];
  isError?: boolean;
}

export interface ToolContext {
  log: (level: string, data: unknown) => void;
}

export interface Field {
  type: "string" | "number" | "strings";
  description: string;
  required?: boolean;
}

export interface Tool {
  name: string;
  description: string;
  fields?: Record<string, Field>;
  call: (args: any, context: ToolContext) => Promise<ToolResult>;
}

interface Request {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, any>;
}

class RpcError extends Error {
  readonly code: number;
  readonly data?: unknown;

  constructor(code: number, message: string, data?: unknown) {
    super(message);
    this.code = code;
    this.data = data;
  }
}

function toJsonSchema(fields: Record<string, Field> = {}) {
  const required = Object.keys(fields).filter((name) => fields[name].required);
  return {
    type: "object",
    properties: Object.fromEntries(
      Object.entries(fields).map(([name, { type, description }]) => [
        name,
        type === "strings" ? { type: "array", items: { type: "string" }, description } : { type, description },
      ]),
    ),
    ...(required.length ? { required } : {}),
  };
}

const VALIDATORS = { string: z.string, number: z.number, strings: () => z.array(z.string()) };

function parseArguments(tool: Tool, args: unknown) {
  const shape = Object.fromEntries(
    Object.entries(tool.fields ?? {}).map(([name, { type, required }]) => {
      const schema: z.ZodType<any> = VALIDATORS[type]();
      return [name, required ? schema : schema.optional()];
    }),
  );
  return z.object(shape).safeParse(args ?? {});
}

export function createMcpServer(info: { name: string; version: string }, tools: Tool[]) {
  const capabilities = { logging: {}, tools: { listChanged: false } };
  let level = 0;

  async function answer({ method, params = {} }: Request, send: (message: object) => void) {
    const version = params._meta?.[VERSION_KEY];
    const stateless = version !== undefined || method === "server/discover";
    if (stateless && version !== STATELESS_VERSION) {
      throw new RpcError(ERROR.version, `Unsupported protocol version: ${version}`, {
        supported: [STATELESS_VERSION],
        requested: version,
      });
    }
    const complete = (result: object) =>
      stateless ? { ...result, resultType: "complete", _meta: { [SERVER_KEY]: info } } : result;
    const cached = (result: object) => complete(stateless ? { ...result, ttlMs: 0, cacheScope: "private" } : result);

    switch (method) {
      case "server/discover":
        return cached({ supportedVersions: [STATELESS_VERSION], capabilities });
      case "tools/list":
        return cached({
          tools: tools.map(({ name, description, fields }) => ({
            name,
            description,
            inputSchema: toJsonSchema(fields),
          })),
        });
      case "tools/call": {
        const tool = tools.find(({ name }) => name === params.name);
        if (!tool) {
          throw new RpcError(ERROR.params, `Tool ${params.name} not found`);
        }
        const args = parseArguments(tool, params.arguments);
        if (!args.success) {
          const problems = args.error.issues.map(({ path, message }) => `${path.join(".")}: ${message}`).join(", ");
          const text = `Input validation error: Invalid arguments for tool ${tool.name}: ${problems}`;
          return complete({ content: [{ type: "text", text }], isError: true });
        }
        return complete(
          await tool.call(args.data, {
            log: (name, data) => {
              if (!stateless && LEVELS.indexOf(name) >= level) {
                send({ jsonrpc: "2.0", method: "notifications/message", params: { level: name, data } });
              }
            },
          }),
        );
      }
    }
    if (!stateless) {
      switch (method) {
        case "initialize":
          return {
            protocolVersion: SESSION_VERSIONS.includes(params.protocolVersion)
              ? params.protocolVersion
              : SESSION_VERSIONS[0],
            capabilities,
            serverInfo: info,
          };
        case "ping":
          return {};
        case "logging/setLevel":
          if (!LEVELS.includes(params.level)) {
            throw new RpcError(ERROR.params, `Unknown level: ${params.level}`);
          }
          level = LEVELS.indexOf(params.level);
          return {};
      }
    }
    throw new RpcError(ERROR.method, "Method not found");
  }

  async function receive(line: string, send: (message: object) => void) {
    let request: Request;
    try {
      request = JSON.parse(line);
    } catch {
      send({ jsonrpc: "2.0", id: null, error: { code: ERROR.parse, message: "Parse error" } });
      return;
    }
    if (typeof request?.method !== "string") {
      if (request?.id === undefined) {
        send({ jsonrpc: "2.0", id: null, error: { code: ERROR.request, message: "Invalid Request" } });
      }
      return;
    }
    if (request.id === undefined) {
      return;
    }
    try {
      send({ jsonrpc: "2.0", id: request.id, result: await answer(request, send) });
    } catch (error) {
      const { code = ERROR.internal, message, data } = error as RpcError;
      send({ jsonrpc: "2.0", id: request.id, error: { code, message, ...(data ? { data } : {}) } });
    }
  }

  return {
    receive,
    serve(input: NodeJS.ReadableStream = process.stdin, output: NodeJS.WritableStream = process.stdout) {
      const send = (message: object) => output.write(`${JSON.stringify(message)}\n`);
      createInterface({ input }).on("line", (line) => {
        if (line.trim()) {
          void receive(line, send);
        }
      });
    },
  };
}
