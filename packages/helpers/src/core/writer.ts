import type { ChatPayloads } from "./payloads.ts";
import type {
  ChatEvent,
  ChatIds,
  DataEventInput,
  DataTypes,
  FilePayload,
  ReasoningFilePayload,
  SourceDocumentPayload,
  SourceUrlPayload,
  StreamTextOptions,
  ToolOutputOptions,
  ToolSet,
  ToolWriterOptions,
} from "./types.ts";
import { cloneValue, DEFAULT_REASONING, DEFAULT_TEXT } from "./utils.ts";

export type ToolHandle<OUTPUT> = {
  sleep(delayMs: number): ToolHandle<OUTPUT>;
  output(output: OUTPUT, options?: ToolOutputOptions): ToolHandle<OUTPUT>;
  error(errorText?: string): ToolHandle<OUTPUT>;
  denied(): ToolHandle<OUTPUT>;
};

export type EventWriter<DATA extends DataTypes, TOOLS extends ToolSet> = {
  text(text?: string, options?: StreamTextOptions): EventWriter<DATA, TOOLS>;
  reasoning(text?: string, options?: StreamTextOptions): EventWriter<DATA, TOOLS>;
  sleep(delayMs: number): EventWriter<DATA, TOOLS>;
  data(part: DataEventInput<DATA>): EventWriter<DATA, TOOLS>;
  error(errorText?: string): EventWriter<DATA, TOOLS>;
  tool<NAME extends keyof TOOLS & string>(
    name: NAME,
    options?: ToolWriterOptions<TOOLS, NAME>,
  ): ToolHandle<TOOLS[NAME]["output"]>;
  sourceUrl(overrides?: Partial<SourceUrlPayload>): EventWriter<DATA, TOOLS>;
  sourceDocument(overrides?: Partial<SourceDocumentPayload>): EventWriter<DATA, TOOLS>;
  file(overrides?: Partial<FilePayload>): EventWriter<DATA, TOOLS>;
  reasoningFile(overrides?: Partial<ReasoningFilePayload>): EventWriter<DATA, TOOLS>;
  custom(kind?: string): EventWriter<DATA, TOOLS>;
  stepStart(): EventWriter<DATA, TOOLS>;
};

export function createEventWriter<DATA extends DataTypes, TOOLS extends ToolSet>(
  events: ChatEvent<DATA, TOOLS>[],
  { ids, payloads }: { ids: ChatIds; payloads: ChatPayloads },
): EventWriter<DATA, TOOLS> {
  type Writer = EventWriter<DATA, TOOLS>;

  function add(event: ChatEvent<DATA, TOOLS>): Writer {
    events.push(event);
    return writer;
  }

  const addText = (kind: "text" | "reasoning", text: string, options: StreamTextOptions) =>
    add({ kind, id: options.id ?? `${kind}-${events.length + 1}`, text, options });

  const writer: Writer = {
    text: (text = DEFAULT_TEXT, options = {}) => addText("text", text, options),
    reasoning: (text = DEFAULT_REASONING, options = {}) => addText("reasoning", text, options),
    sleep: (delayMs) => add({ kind: "sleep", delayMs, phase: "after-start" }),
    error: (errorText = "An error occurred.") => add({ kind: "error", errorText }),
    sourceUrl: (overrides) => add({ kind: "source-url", part: payloads.sourceUrl(overrides) }),
    sourceDocument: (overrides) => add({ kind: "source-document", part: payloads.sourceDocument(overrides) }),
    file: (overrides) => add({ kind: "file", part: payloads.file(overrides) }),
    reasoningFile: (overrides) => add({ kind: "reasoning-file", part: payloads.reasoningFile(overrides) }),
    custom: (kind) => add({ kind: "custom", part: payloads.custom(kind) }),
    stepStart: () => add({ kind: "step-start" }),

    data(part) {
      const { type, id, data, transient } = cloneValue(part);
      return add({ kind: "data", name: type.slice("data-".length), id, data, transient } as ChatEvent<DATA, TOOLS>);
    },

    tool<NAME extends keyof TOOLS & string>(name: NAME, options: ToolWriterOptions<TOOLS, NAME> = {}) {
      const own = cloneValue(options);
      const { title, toolMetadata, providerExecuted, dynamic } = own;
      const toolCallId = own.toolCallId ?? ids.nextToolCallId();
      ids.reserveToolCallId(toolCallId);
      add({
        kind: "tool-input",
        name,
        toolCallId,
        title,
        toolMetadata,
        providerExecuted,
        dynamic,
        input: own.input ?? {},
      });

      function resolve(method: string, event: ChatEvent<DATA, TOOLS>) {
        if (own.needsApproval) {
          throw new Error(
            `A needsApproval tool call resolves from the user's decision; remove the ${method}() call.`,
          );
        }
        add(event);
        return handle;
      }

      const handle: ToolHandle<TOOLS[NAME]["output"]> = {
        sleep(delayMs) {
          writer.sleep(delayMs);
          return handle;
        },
        output: (output, { preliminary } = {}) =>
          resolve("output", {
            kind: "tool-output",
            toolCallId,
            output: cloneValue(output),
            preliminary,
            providerExecuted,
            toolMetadata,
            dynamic,
          }),
        error: (errorText = "Tool call failed.") =>
          resolve("error", { kind: "tool-error", toolCallId, errorText, providerExecuted, toolMetadata, dynamic }),
        denied: () => resolve("denied", { kind: "tool-denied", toolCallId }),
      };

      if (own.needsApproval) {
        const approvalId = own.approvalId ?? ids.nextApprovalId();
        ids.reserveApprovalId(approvalId);
        add({ kind: "tool-approval-request", toolCallId, approvalId, output: own.output, errorText: own.errorText });
        return handle;
      }

      if (own.output !== undefined) handle.output(own.output);
      if (own.errorText !== undefined) handle.error(own.errorText);
      return handle;
    },
  };

  return writer;
}
