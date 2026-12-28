import type { ChatEvent, DataTypes, NeutralChunk, StreamStep, ToolSet } from "./types.ts";
import { splitTextDeltas } from "./utils.ts";

export type LowerEventsOptions<METADATA> = {
  delayMs?: number;
  messageId?: string;
  messageMetadata?: METADATA;
};

const chunkTypes: Partial<Record<ChatEvent["kind"], NeutralChunk["type"]>> = {
  "tool-input": "tool-input-available",
  "tool-output": "tool-output-available",
  "tool-error": "tool-output-error",
  "tool-denied": "tool-output-denied",
  "step-start": "start-step",
};

export function lowerEvents<METADATA, DATA extends DataTypes, TOOLS extends ToolSet>(
  events: ChatEvent<DATA, TOOLS>[],
  options: LowerEventsOptions<METADATA>,
): StreamStep<METADATA, DATA, TOOLS>[] {
  type Step = StreamStep<METADATA, DATA, TOOLS>;
  const steps: Step[] = [];
  const sleep = (delayMs: number) => steps.push({ kind: "sleep", delayMs });
  const send = (chunk: object) => steps.push({ kind: "chunk", chunk } as Step);

  const firstEvent = events.findIndex((event) => event.kind !== "sleep" || event.phase !== "before-start");
  const lead = firstEvent === -1 ? events.length : firstEvent;
  for (const event of events.slice(0, lead)) if (event.kind === "sleep") sleep(event.delayMs);

  send({ type: "start", messageId: options.messageId });

  for (const event of events.slice(lead)) {
    if (event.kind === "sleep") {
      sleep(event.delayMs);
    } else if (event.kind === "text" || event.kind === "reasoning") {
      const { kind, id, text, options: own } = event;
      const delayMs = own?.delayMs ?? options.delayMs;
      send({ type: `${kind}-start`, id });
      for (const delta of own?.mode === "instant" ? [text] : splitTextDeltas(text)) {
        if (delayMs) sleep(delayMs);
        send({ type: `${kind}-delta`, id, delta });
      }
      send({ type: `${kind}-end`, id });
    } else if (event.kind === "error") {
      send({ type: "error", errorText: event.errorText });
      steps.push({ kind: "close" });
      return steps;
    } else if (event.kind === "tool-input") {
      const { kind, name, ...call } = event;
      send({ type: chunkTypes[kind], toolName: name, ...call });
    } else if (event.kind === "tool-approval-request") {
      send({ type: event.kind, approvalId: event.approvalId, toolCallId: event.toolCallId });
    } else {
      const { kind, ...rest } = event;
      send({ type: chunkTypes[kind] ?? kind, ...rest });
    }
  }

  send({ type: "finish", finishReason: "stop", messageMetadata: options.messageMetadata });
  steps.push({ kind: "close" });
  return steps;
}
