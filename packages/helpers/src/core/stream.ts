import type { ChunkEncoder, DataTypes, NeutralChunk, StreamStep, ToolSet } from "./types.ts";
import { wait } from "./utils.ts";

export function createTurnStream<
  CHUNK,
  METADATA = unknown,
  DATA extends DataTypes = DataTypes,
  TOOLS extends ToolSet = ToolSet,
>(
  steps: StreamStep<METADATA, DATA, TOOLS>[],
  encode: ChunkEncoder<CHUNK, METADATA, DATA, TOOLS>,
  signal?: AbortSignal,
): ReadableStream<CHUNK> {
  let cancelled = false;

  return new ReadableStream<CHUNK>({
    async start(controller) {
      let started = false;

      function enqueue(chunk: NeutralChunk<METADATA, DATA, TOOLS>) {
        const encoded = encode(chunk);
        if (encoded === null) return;
        for (const item of Array.isArray(encoded) ? encoded : [encoded]) controller.enqueue(item);
      }

      for (const step of steps) {
        if (step.kind === "sleep" && !cancelled) await wait(step.delayMs, signal);
        if (cancelled) return;
        if (signal?.aborted) {
          if (started) enqueue({ type: "abort", reason: "aborted" });
          break;
        }
        if (step.kind === "close") break;
        if (step.kind === "chunk") {
          enqueue(step.chunk);
          started ||= step.chunk.type === "start";
        }
      }

      controller.close();
    },

    cancel() {
      cancelled = true;
    },
  });
}
