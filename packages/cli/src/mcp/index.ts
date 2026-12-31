import packageJson from "../../package.json" with { type: "json" };
import { dedent } from "../dedent.ts";
import { getRegistryItems } from "../registry/api.ts";
import { withRegistryContext } from "../registry/context.ts";
import { RegistryError } from "../registry/errors.ts";
import { resolveSearchRegistries, SEARCHABLE_TYPES, searchRegistries } from "../registry/search.ts";
import { createMcpServer, type Field, type Tool, type ToolContext, type ToolResult } from "./server.ts";
import {
  findUnknownTypesMessage,
  formatItemExamples,
  formatRegistryItems,
  formatSearchResultsWithPagination,
  formatSkippedRegistries,
  getMcpConfig,
  npxCli,
} from "./utils.ts";

export const createServer = () => createMcpServer({ name: "statosphere-ui", version: packageJson.version }, tools);

function sendGitHubAuthNotice(context: ToolContext, message: string) {
  console.error(message);
  context.log("info", message);
}

function registryTool<Args>(callback: (args: Args) => Promise<ToolResult>): Tool["call"] {
  return (args, context) =>
    withRegistryContext(
      async () => {
        try {
          return await callback(args);
        } catch (error) {
          return formatToolError(error);
        }
      },
      { onGitHubAuthNotice: (message) => sendGitHubAuthNotice(context, message) },
    );
}

function textResult(text: string): ToolResult {
  return { content: [{ type: "text", text }] };
}

function errorResult(text: string): ToolResult {
  return { content: [{ type: "text", text }], isError: true };
}

function formatToolError(error: unknown): ToolResult {
  if (error instanceof RegistryError) {
    let errorMessage = error.message;

    if (error.suggestion) {
      errorMessage += `\n\n${error.suggestion}`;
    }

    if (error.context) {
      errorMessage += `\n\nContext: ${JSON.stringify(error.context, null, 2)}`;
    }

    return errorResult(dedent`Error (${error.code}): ${errorMessage}`);
  }

  const errorMessage = error instanceof Error ? error.message : String(error);
  return errorResult(dedent`Error: ${errorMessage}`);
}

const NO_REGISTRIES_MESSAGE = dedent`No registries are configured. Add registries to components.json (use get_project_registries to inspect) or pass them explicitly.`;

interface SearchArgs {
  registries?: string[];
  query: string;
  types?: string[];
  limit?: number;
  offset?: number;
}

interface ItemsArgs {
  items: string[];
}

const listRegistriesField: Field = {
  type: "strings",
  description:
    "Array of registry names to list (e.g., ['@statosphere', '@acme']). Omit to list from every registry configured in components.json.",
};

const searchRegistriesField: Field = {
  type: "strings",
  description:
    "Array of registry names to search (e.g., ['@statosphere', '@acme']). Omit to search every registry configured in components.json.",
};

const typesField: Field = {
  type: "strings",
  description: `Filter by item type. One of: ${SEARCHABLE_TYPES.join(", ")}.`,
};

const limitField: Field = {
  type: "number",
  description: "Maximum number of items to return (defaults to 100; use 0 for no limit)",
};

const offsetField: Field = { type: "number", description: "Number of items to skip for pagination" };

const tools: Tool[] = [
  {
    name: "get_project_registries",
    description:
      "Get configured registry names from components.json - Returns error if no components.json exists (run the init command of the CLI to create one)",
    call: registryTool(async () => {
      const config = await getMcpConfig(process.cwd());

      if (!config?.registries) {
        return textResult(dedent`No components.json found or no registries configured.

          To fix this:
          1. Use the \`init\` command to create a components.json file
          2. Or manually create components.json with a registries section`);
      }

      return textResult(dedent`The following registries are configured in the current project:

        ${Object.keys(config.registries)
          .map((registry) => `- ${registry}`)
          .join("\n")}

        You can view the items in a registry by running:
        \`${await npxCli("view @name-of-registry")}\`

        For example: \`${await npxCli("view @statosphere")}\` or \`${await npxCli(
          "view @statosphere @acme",
        )}\` to view multiple registries.
        `);
    }),
  },

  {
    name: "list_items_in_registries",
    description: "List items from registries (requires components.json - run the init command of the CLI if missing)",
    fields: {
      registries: listRegistriesField,
      types: typesField,
      limit: limitField,
      offset: offsetField,
    },
    call: registryTool(async (args: SearchArgs) => {
      const unknownTypesMessage = findUnknownTypesMessage(args.types);
      if (unknownTypesMessage) {
        return errorResult(unknownTypesMessage);
      }

      const config = await getMcpConfig(process.cwd());

      const listAll = !args.registries?.length;
      const registries = resolveSearchRegistries(args.registries ?? [], config);

      if (registries.length === 0) {
        return textResult(NO_REGISTRIES_MESSAGE);
      }

      const results = await searchRegistries(registries, {
        types: args.types,
        limit: args.limit ?? 100,
        offset: args.offset,
        config,
        useCache: false,
        continueOnError: listAll,
      });

      const skippedNote = formatSkippedRegistries(results);

      if (results.items.length === 0) {
        return textResult(dedent`No items found in registries ${registries.join(", ")}.${skippedNote}`);
      }

      return textResult((await formatSearchResultsWithPagination(results, { registries })) + skippedNote);
    }),
  },

  {
    name: "search_items_in_registries",
    description:
      "Search for components in registries using fuzzy matching (requires components.json). After finding an item, use get_item_examples_from_registries to see usage examples.",
    fields: {
      registries: searchRegistriesField,
      query: {
        type: "string",
        description: "Search query string for fuzzy matching against item names and descriptions",
        required: true,
      },
      types: typesField,
      limit: limitField,
      offset: offsetField,
    },
    call: registryTool(async (args: SearchArgs) => {
      const unknownTypesMessage = findUnknownTypesMessage(args.types);
      if (unknownTypesMessage) {
        return errorResult(unknownTypesMessage);
      }

      const config = await getMcpConfig(process.cwd());

      const searchAll = !args.registries?.length;
      const registries = resolveSearchRegistries(args.registries ?? [], config);

      if (registries.length === 0) {
        return textResult(NO_REGISTRIES_MESSAGE);
      }

      const results = await searchRegistries(registries, {
        query: args.query,
        types: args.types,
        limit: args.limit ?? 100,
        offset: args.offset,
        config,
        useCache: false,
        continueOnError: searchAll,
      });

      const skippedNote = formatSkippedRegistries(results);

      if (results.items.length === 0) {
        return textResult(
          dedent`No items found matching "${args.query}" in registries ${registries.join(
            ", ",
          )}. Try searching with a different query or registry.${skippedNote}`,
        );
      }

      return textResult(
        (await formatSearchResultsWithPagination(results, {
          query: args.query,
          registries,
        })) + skippedNote,
      );
    }),
  },

  {
    name: "view_items_in_registries",
    description:
      "View detailed information about specific registry items including the name, description, type and files content. For usage examples, use get_item_examples_from_registries instead.",
    fields: {
      items: {
        type: "strings",
        description: "Array of item names with registry prefix (e.g., ['@statosphere/button', '@statosphere/card'])",
        required: true,
      },
    },
    call: registryTool(async (args: ItemsArgs) => {
      const registryItems = await getRegistryItems(args.items, {
        config: await getMcpConfig(process.cwd()),
        useCache: false,
      });

      if (registryItems?.length === 0) {
        return textResult(dedent`No items found for: ${args.items.join(", ")}

          Make sure the item names are correct and include the registry prefix (e.g., @statosphere/button).`);
      }

      const formattedItems = formatRegistryItems(registryItems);

      return textResult(dedent`Item Details:

        ${formattedItems.join("\n\n---\n\n")}`);
    }),
  },

  {
    name: "get_item_examples_from_registries",
    description:
      "Find usage examples and demos with their complete code. Search for patterns like 'accordion-demo', 'button example', 'card-demo', etc. Returns full implementation code with dependencies.",
    fields: {
      registries: searchRegistriesField,
      query: {
        type: "string",
        description:
          "Search query for examples (e.g., 'accordion-demo', 'button demo', 'card example', 'tooltip-demo', 'example-booking-form', 'example-hero'). Common patterns: '{item-name}-demo', '{item-name} example', 'example {item-name}'",
        required: true,
      },
    },
    call: registryTool(async (args: SearchArgs) => {
      const config = await getMcpConfig();

      const searchAll = !args.registries?.length;
      const registries = resolveSearchRegistries(args.registries ?? [], config);

      if (registries.length === 0) {
        return textResult(NO_REGISTRIES_MESSAGE);
      }

      const results = await searchRegistries(registries, {
        query: args.query,
        config,
        useCache: false,
        continueOnError: searchAll,
      });

      if (results.items.length === 0) {
        return textResult(dedent`No examples found for query "${args.query}".

          Try searching with patterns like:
          - "accordion-demo" for accordion examples
          - "button demo" or "button example"
          - Component name followed by "-demo" or "example"

          You can also:
          1. Use search_items_in_registries to find all items matching your query
          2. View the main component with view_items_in_registries for inline usage documentation`);
      }

      const itemNames = results.items.map((item) => item.addCommandArgument);
      const fullItems = await getRegistryItems(itemNames, {
        config,
        useCache: false,
      });

      return textResult(formatItemExamples(fullItems, args.query));
    }),
  },

  {
    name: "get_add_command_for_items",
    description:
      "Get the StatoSphere UI CLI add command for specific items in a registry. This is useful for adding one or more components to your project.",
    fields: {
      items: {
        type: "strings",
        description:
          "Array of items to get the add command for prefixed with the registry name (e.g., ['@statosphere/button', '@statosphere/card'])",
        required: true,
      },
    },
    call: registryTool(async (args: ItemsArgs) => textResult(await npxCli(`add ${args.items.join(" ")}`))),
  },

  {
    name: "get_audit_checklist",
    description:
      "After creating new components or generating new code files, use this tool for a quick checklist to verify that everything is working as expected. Make sure to run the tool after all required steps have been completed.",
    call: registryTool(async () =>
      textResult(dedent`## Component Audit Checklist

        After adding or generating components, check the following common issues:

        - [ ] Ensure imports are correct i.e named vs default imports
        - [ ] Run \`npx statosphere check\` and \`npx statosphere build\`.
        - [ ] Ensure all dependencies are installed.
        - [ ] Check for linting errors or warnings
        - [ ] Use the Playwright MCP if available.
        `),
    ),
  },
];
