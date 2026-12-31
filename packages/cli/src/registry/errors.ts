import { z } from "../schema/z.ts";
import { REGISTRY_URL, SITE_URL } from "./constants.ts";
import { hideSecrets, hideSecretsIn } from "./secrets.ts";

export const RegistryErrorCode = {
  NETWORK_ERROR: "NETWORK_ERROR",
  NOT_FOUND: "NOT_FOUND",
  GONE: "GONE",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  FETCH_ERROR: "FETCH_ERROR",

  NOT_CONFIGURED: "NOT_CONFIGURED",
  INVALID_CONFIG: "INVALID_CONFIG",
  MISSING_ENV_VARS: "MISSING_ENV_VARS",

  LOCAL_FILE_ERROR: "LOCAL_FILE_ERROR",

  PARSE_ERROR: "PARSE_ERROR",
  VALIDATION_ERROR: "VALIDATION_ERROR",

  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const;

export type RegistryErrorCode = (typeof RegistryErrorCode)[keyof typeof RegistryErrorCode];

export class RegistryError extends Error {
  public readonly code: RegistryErrorCode;
  public readonly statusCode?: number;
  public readonly context?: Record<string, unknown>;
  public readonly suggestion?: string;
  public readonly timestamp: Date;
  public readonly cause?: unknown;

  constructor(
    message: string,
    options: {
      code?: RegistryErrorCode;
      statusCode?: number;
      cause?: unknown;
      context?: Record<string, unknown>;
      suggestion?: string;
    } = {},
  ) {
    super(hideSecrets(message));
    this.name = "RegistryError";
    this.code = options.code || RegistryErrorCode.UNKNOWN_ERROR;
    this.statusCode = options.statusCode;
    this.cause = hideSecretsIn(options.cause);
    this.context = hideSecretsIn(options.context);
    this.suggestion = options.suggestion;
    this.timestamp = new Date();

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      context: this.context,
      suggestion: this.suggestion,
      timestamp: this.timestamp,
      stack: this.stack,
    };
  }
}

export class RegistryUnreachableError extends RegistryError {
  readonly url: string;

  constructor(url: string, reason: string, cause?: unknown) {
    const ours = url.startsWith(`${REGISTRY_URL}/`);
    const address = ours ? REGISTRY_URL : url;

    super(`No registry answers at ${address}: ${reason}.`, {
      code: RegistryErrorCode.NETWORK_ERROR,
      cause,
      context: { url },
      suggestion: ours
        ? [
            "Check your network connection, or try again later.",
            `If the registry is at another address, name it: REGISTRY_URL=https://example.com/r`,
            "The components are also an npm package, which needs no registry: npm install @statosphere/ui",
            "Its README says how to set it up: https://www.npmjs.com/package/@statosphere/ui",
          ].join("\n")
        : "Check your network connection, and the address of the registry in components.json.",
    });
    this.url = hideSecrets(url);
    this.name = "RegistryUnreachableError";
  }
}

export class RegistryNotFoundError extends RegistryError {
  readonly url: string;

  constructor(url: string, cause?: unknown) {
    const message = `The item at ${url} was not found. It may not exist at the registry.`;

    super(message, {
      code: RegistryErrorCode.NOT_FOUND,
      statusCode: 404,
      cause,
      context: { url },
      suggestion: "Check if the item name is correct and the registry URL is accessible.",
    });
    this.url = hideSecrets(url);
    this.name = "RegistryNotFoundError";
  }
}

export class RegistryGoneError extends RegistryError {
  readonly url: string;

  constructor(url: string, cause?: unknown) {
    const message = `The item at ${url} is no longer available. It may have been removed or expired.`;

    super(message, {
      code: RegistryErrorCode.GONE,
      statusCode: 410,
      cause,
      context: { url },
      suggestion:
        "This resource was previously available but has been permanently removed. Check if a newer version exists or contact the registry maintainer.",
    });
    this.url = hideSecrets(url);
    this.name = "RegistryGoneError";
  }
}

export class RegistryUnauthorizedError extends RegistryError {
  readonly url: string;

  constructor(url: string, cause?: unknown) {
    const message = `You are not authorized to access the item at ${url}. If this is a remote registry, you may need to authenticate.`;

    super(message, {
      code: RegistryErrorCode.UNAUTHORIZED,
      statusCode: 401,
      cause,
      context: { url },
      suggestion: "Check your authentication credentials and environment variables.",
    });
    this.url = hideSecrets(url);
    this.name = "RegistryUnauthorizedError";
  }
}

export class RegistryForbiddenError extends RegistryError {
  readonly url: string;

  constructor(url: string, cause?: unknown) {
    const message = `You are not authorized to access the item at ${url}. If this is a remote registry, you may need to authenticate.`;

    super(message, {
      code: RegistryErrorCode.FORBIDDEN,
      statusCode: 403,
      cause,
      context: { url },
      suggestion: "Check your authentication credentials and environment variables.",
    });
    this.url = hideSecrets(url);
    this.name = "RegistryForbiddenError";
  }
}

export class RegistryFetchError extends RegistryError {
  readonly url: string;
  readonly responseBody?: string;

  constructor(url: string, statusCode?: number, responseBody?: string, cause?: unknown) {
    const baseMessage = statusCode
      ? `Failed to fetch from registry (${statusCode}): ${url}`
      : `Failed to fetch from registry: ${url}`;

    const message = typeof cause === "string" && cause ? `${baseMessage} - ${cause}` : baseMessage;

    let suggestion = "Check your network connection and try again.";
    if (statusCode === 404) {
      suggestion = "The requested resource was not found. Check the URL or item name.";
    } else if (statusCode === 500) {
      suggestion = "The registry server encountered an error. Try again later.";
    } else if (statusCode && statusCode >= 400 && statusCode < 500) {
      suggestion = "There was a client error. Check your request parameters.";
    }

    super(message, {
      code: RegistryErrorCode.FETCH_ERROR,
      statusCode,
      cause,
      context: { url, responseBody },
      suggestion,
    });
    this.url = hideSecrets(url);
    this.responseBody = hideSecretsIn(responseBody);
    this.name = "RegistryFetchError";
  }
}

export class RegistryNotConfiguredError extends RegistryError {
  readonly registryName: string | null;

  constructor(registryName: string | null) {
    const message = registryName
      ? `Unknown registry "${registryName}". Make sure it is defined under "registries" in your components.json or package.json file:
{
  "registries": {
    "${registryName}": "[URL_TO_REGISTRY]"
  }
}`
      : `Unknown registry. Make sure it is defined under "registries" in your components.json or package.json file.`;

    super(message, {
      code: RegistryErrorCode.NOT_CONFIGURED,
      context: { registryName },
      suggestion:
        registryName === "@shadcn"
          ? "The components of StatoSphere UI are in the registry @statosphere, which is built in. Those of @shadcn are for React."
          : 'Add the registry configuration under "registries" in your components.json or package.json file.',
    });
    this.registryName = registryName;
    this.name = "RegistryNotConfiguredError";
  }
}

export class RegistryLocalFileError extends RegistryError {
  readonly filePath: string;

  constructor(
    filePath: string,
    cause?: unknown,
    options: {
      message?: string;
      context?: Record<string, unknown>;
      suggestion?: string;
    } = {},
  ) {
    super(options.message ?? `Failed to read local registry file: ${filePath}`, {
      code: RegistryErrorCode.LOCAL_FILE_ERROR,
      cause,
      context: { filePath, ...options.context },
      suggestion: options.suggestion ?? "Check if the file exists and you have read permissions.",
    });
    this.filePath = filePath;
    this.name = "RegistryLocalFileError";
  }
}

export class RegistrySourceFileError extends RegistryError {
  readonly filePath: string;

  constructor(
    filePath: string,
    cause?: unknown,
    options: {
      message?: string;
      context?: Record<string, unknown>;
      suggestion?: string;
    } = {},
  ) {
    super(options.message ?? `Failed to read registry source file: ${filePath}`, {
      code: RegistryErrorCode.FETCH_ERROR,
      cause,
      context: { filePath, ...options.context },
      suggestion: options.suggestion ?? "Check if the source file exists and is accessible.",
    });
    this.filePath = filePath;
    this.name = "RegistrySourceFileError";
  }
}

export class RegistryParseError extends RegistryError {
  public readonly parseError: unknown;

  readonly item: string;

  constructor(
    item: string,
    parseError: unknown,
    options: {
      subject?: string;
      context?: Record<string, unknown>;
      suggestion?: string;
    } = {},
  ) {
    const subject = options.subject ?? "registry item";
    let message = `Failed to parse ${subject}: ${item}`;

    if (parseError instanceof z.ZodError) {
      message = `Failed to parse ${subject}: ${item}\n${parseError.issues
        .map((e) => `  - ${e.path.join(".")}: ${e.message}`)
        .join("\n")}`;
    }

    super(message, {
      code: RegistryErrorCode.PARSE_ERROR,
      cause: parseError,
      context: { item, ...options.context },
      suggestion:
        options.suggestion ??
        `The registry item may be corrupted or have an invalid format. Please make sure it returns a valid JSON object. See ${SITE_URL}/schema/registry-item.json.`,
    });
    this.item = hideSecrets(item);

    this.parseError = parseError;
    this.name = "RegistryParseError";
  }
}

export class RegistryValidationError extends RegistryError {
  constructor(
    message: string,
    options: {
      registryFile?: string;
      cause?: unknown;
      context?: Record<string, unknown>;
      suggestion?: string;
    } = {},
  ) {
    super(message, {
      code: RegistryErrorCode.VALIDATION_ERROR,
      cause: options.cause,
      context: {
        ...(options.registryFile ? { registryFile: options.registryFile } : {}),
        ...options.context,
      },
      suggestion: options.suggestion ?? "Update the registry.json file and try running the command again.",
    });
    this.name = "RegistryValidationError";
  }
}

export class RegistryItemNotFoundError extends RegistryError {
  readonly itemName: string;

  constructor(itemName: string) {
    super(`Registry item "${itemName}" was not found.`, {
      code: RegistryErrorCode.NOT_FOUND,
      statusCode: 404,
      context: { itemName },
      suggestion: "Check that the item name exists in the resolved registry catalog.",
    });
    this.itemName = itemName;
    this.name = "RegistryItemNotFoundError";
  }
}

export class RegistryMissingEnvironmentVariablesError extends RegistryError {
  readonly registryName: string;
  readonly missingVars: string[];

  constructor(registryName: string, missingVars: string[]) {
    const message =
      `Registry "${registryName}" requires the following environment variables:\n\n` +
      missingVars.map((v) => `  • ${v}`).join("\n");

    super(message, {
      code: RegistryErrorCode.MISSING_ENV_VARS,
      context: { registryName, missingVars },
      suggestion: "Set the required environment variables to your .env or .env.local file.",
    });
    this.registryName = registryName;
    this.missingVars = missingVars;
    this.name = "RegistryMissingEnvironmentVariablesError";
  }
}

export class RegistryInvalidNamespaceError extends RegistryError {
  readonly name: string;

  constructor(name: string) {
    const message = `Invalid registry namespace: "${name}". Registry names must start with @ (e.g., @statosphere, @acme).`;

    super(message, {
      code: RegistryErrorCode.VALIDATION_ERROR,
      context: { name },
      suggestion: "Use a valid registry name starting with @ or provide a direct URL to the registry.",
    });
    this.name = name;
    this.name = "RegistryInvalidNamespaceError";
  }
}

export class ConfigMissingError extends RegistryError {
  readonly cwd: string;

  constructor(cwd: string) {
    const message = `No components.json found in ${cwd} or parent directories.`;

    super(message, {
      code: RegistryErrorCode.NOT_CONFIGURED,
      context: { cwd },
      suggestion:
        "Run 'npx @statosphere/ui-cli@latest init' to create a components.json file, or check that you're in the correct directory.",
    });
    this.cwd = cwd;
    this.name = "ConfigMissingError";
  }
}

export class ConfigParseError extends RegistryError {
  readonly cwd: string;
  readonly configFile: "components.json" | "package.json" | "config";

  constructor(
    cwd: string,
    parseError: unknown,
    configFile: "components.json" | "package.json" | "config" = "components.json",
  ) {
    const configName =
      configFile === "package.json"
        ? 'package.json "registries"'
        : configFile === "config"
          ? "provided config"
          : "components.json";
    let message = `Invalid ${configName} configuration in ${cwd}.`;

    if (parseError instanceof z.ZodError) {
      message = `Invalid ${configName} configuration in ${cwd}:\n${parseError.issues
        .map((e) => `  - ${e.path.join(".")}: ${e.message}`)
        .join("\n")}`;
    }

    super(message, {
      code: RegistryErrorCode.INVALID_CONFIG,
      cause: parseError,
      context: { cwd, configFile },
      suggestion:
        configFile === "package.json"
          ? 'Check the "registries" field in your package.json file for invalid configuration.'
          : configFile === "config"
            ? "Pass a valid full project config, or omit resolvedPaths and provide only registry configuration."
            : "Check your components.json file for syntax errors or invalid configuration. Run 'npx @statosphere/ui-cli@latest init' to regenerate a valid configuration.",
    });
    this.cwd = cwd;
    this.configFile = configFile;
    this.name = "ConfigParseError";
  }
}

export class RegistriesIndexParseError extends RegistryError {
  public readonly parseError: unknown;

  constructor(parseError: unknown) {
    let message = "Failed to parse registries index";

    if (parseError instanceof z.ZodError) {
      const invalidNamespaces = parseError.issues
        .filter((e) => e.path.length > 0)
        .map((e) => `"${String(e.path[0])}"`)
        .filter((v, i, arr) => arr.indexOf(v) === i);

      if (invalidNamespaces.length > 0) {
        message = `Failed to parse registries index. Invalid registry namespace(s): ${invalidNamespaces.join(
          ", ",
        )}\n${parseError.issues.map((e) => `  - ${e.path.join(".")}: ${e.message}`).join("\n")}`;
      } else {
        message = `Failed to parse registries index:\n${parseError.issues
          .map((e) => `  - ${e.path.join(".")}: ${e.message}`)
          .join("\n")}`;
      }
    }

    super(message, {
      code: RegistryErrorCode.PARSE_ERROR,
      cause: parseError,
      context: { parseError },
      suggestion:
        "The registries index may be corrupted or have invalid registry namespace format. Registry names must start with @ (e.g., @statosphere, @example).",
    });

    this.parseError = parseError;
    this.name = "RegistriesIndexParseError";
  }
}

export class InvalidConfigIconLibraryError extends RegistryError {
  readonly iconLibrary: string;
  readonly validOptions: string[];

  constructor(iconLibrary: string, validOptions: string[]) {
    const message = `Invalid icon library "${iconLibrary}". Valid options are: ${validOptions.join(", ")}`;

    super(message, {
      code: RegistryErrorCode.INVALID_CONFIG,
      context: { iconLibrary, validOptions },
      suggestion: `Update the "iconLibrary" field in your components.json to one of: ${validOptions.join(", ")}`,
    });
    this.iconLibrary = iconLibrary;
    this.validOptions = validOptions;
    this.name = "InvalidConfigIconLibraryError";
  }
}
