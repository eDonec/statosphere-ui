import { ChevronDownIcon } from "@statosphere/ui/icons/lucide"

import { highlightCode } from "@statosphere/ui/lib/highlight-code"
import { Button } from "@statosphere/ui/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@statosphere/ui/code-block"

const code = `import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Message {
  id: number
  text: string
}

export function Chat() {
  let input = $state("")
  let messages = $state<Message[]>([])

  function send(event: SubmitEvent) {
    event.preventDefault()
    messages = [...messages, { id: messages.length, text: input }]
    input = ""
  }

  return (
    <div class="flex flex-col gap-4">
      {messages.map((message) => (
        <p key={message.id}>{message.text}</p>
      ))}
      <form class="flex gap-2" onSubmit={send}>
        <Input
          aria-label="Message"
          value={input}
          onInput={(event) => (input = event.currentTarget.value)}
        />
        <Button type="submit" disabled={input.trim() === ""}>
          Send
        </Button>
      </form>
    </div>
  )
}`

export default async function CodeBlockShowMore() {
  let expanded = $state(false)
  const lines = await highlightCode(code, "tsx")
  const id = $id()

  return (
    <div class="w-full max-w-md" data-expanded={expanded}>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/components/chat.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent
          id={id}
          lineNumbers
          class="not-in-data-expanded:max-h-64 not-in-data-expanded:scroll-fade-y not-in-data-expanded:overflow-y-hidden"
        >
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
        <CodeBlockFooter class="justify-center">
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => (expanded = !expanded)}
          >
            <ChevronDownIcon class="transition-transform in-aria-expanded:rotate-180" />
            {expanded ? "Show less" : "Show more"}
          </Button>
        </CodeBlockFooter>
      </CodeBlock>
    </div>
  )
}
