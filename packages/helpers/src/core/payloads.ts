import type {
  ChatIds,
  CustomPayload,
  FilePayload,
  JsonRecord,
  ReasoningFilePayload,
  SourceDocumentPayload,
  SourceUrlPayload,
} from "./types.ts";
import { cloneValue } from "./utils.ts";

export type ChatPayloads = {
  file(overrides?: Partial<FilePayload>): FilePayload;
  reasoningFile(overrides?: Partial<ReasoningFilePayload>): ReasoningFilePayload;
  sourceUrl(overrides?: Partial<SourceUrlPayload>): SourceUrlPayload;
  sourceDocument(overrides?: Partial<SourceDocumentPayload>): SourceDocumentPayload;
  custom(kind?: string, options?: { providerMetadata?: JsonRecord }): CustomPayload;
};

export function createChatPayloads(ids: ChatIds): ChatPayloads {
  function resolveSourceId(sourceId?: string) {
    if (sourceId === undefined) return ids.nextSourceId();
    ids.reserveSourceId(sourceId);
    return sourceId;
  }

  return {
    file: (overrides = {}) => ({
      mediaType: "image/png",
      filename: "receipt.png",
      url: "https://example.com/receipt.png",
      ...cloneValue(overrides),
    }),

    reasoningFile: (overrides = {}) => ({
      mediaType: "text/plain",
      url: "data:text/plain;base64,cmVhc29uaW5n",
      ...cloneValue(overrides),
    }),

    sourceUrl({ sourceId, url = "https://ai-sdk.dev/docs", title = "AI SDK Docs", providerMetadata } = {}) {
      return { sourceId: resolveSourceId(sourceId), url, title, providerMetadata: cloneValue(providerMetadata) };
    },

    sourceDocument({
      sourceId,
      mediaType = "text/markdown",
      title = "Retrieved document",
      filename,
      providerMetadata,
    } = {}) {
      return {
        sourceId: resolveSourceId(sourceId),
        mediaType,
        title,
        filename,
        providerMetadata: cloneValue(providerMetadata),
      };
    },

    custom: (kind = "test.output", options = {}) => ({ kind, ...cloneValue(options) }),
  };
}

export function createMetadataFactory<METADATA>(now: Date | string = "2026-01-01T00:00:00.000Z") {
  const createdAt = new Date(now).toISOString();

  return (overrides: Partial<METADATA> = {}) => ({ createdAt, ...cloneValue(overrides) }) as METADATA;
}
