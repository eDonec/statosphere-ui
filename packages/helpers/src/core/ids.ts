import type { ChatIds, ChatIdsOptions } from "./types.ts";

function createSequence(prefix: string) {
  const reserved = new Set<string>();
  const numbered = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-(\\d+)$`);
  let index = 0;

  function reserve(id: string) {
    reserved.add(id);
    const seen = Number(numbered.exec(id)?.[1]);
    if (Number.isSafeInteger(seen)) index = Math.max(index, seen);
  }

  function next() {
    do index += 1;
    while (reserved.has(`${prefix}-${index}`));
    const id = `${prefix}-${index}`;
    reserve(id);
    return id;
  }

  return { next, reserve };
}

export function createChatIds(options: ChatIdsOptions = {}): ChatIds {
  const messages = createSequence(options.messageIdPrefix ?? "msg");
  const calls = createSequence(options.toolCallIdPrefix ?? "call");
  const sources = createSequence(options.sourceIdPrefix ?? "source");
  const approvals = createSequence(options.approvalIdPrefix ?? "approval");

  return {
    nextMessageId: messages.next,
    nextToolCallId: calls.next,
    nextSourceId: sources.next,
    nextApprovalId: approvals.next,
    reserveMessageId: messages.reserve,
    reserveToolCallId: calls.reserve,
    reserveSourceId: sources.reserve,
    reserveApprovalId: approvals.reserve,
  };
}
