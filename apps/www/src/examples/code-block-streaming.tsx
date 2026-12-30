import { Button } from "@statosphere/ui/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@statosphere/ui/code-block"
import { RotateCcwIcon } from "@statosphere/ui/icons/lucide"
import { highlightCode } from "@statosphere/ui/lib/highlight-code"

import streamCode from "../behaviours/stream-code.client"

const blocks: {
  title?: string
  language: string
  code: string
  lineNumbers?: boolean
  highlight?: number[]
  diff?: boolean
}[] = [
  {
    title: "hooks/use-debounce.ts",
    language: "ts",
    lineNumbers: true,
    code: `export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = React.useState(value)

  React.useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])

  return debounced
}`,
  },
  {
    language: "bash",
    code: "pnpm dlx shadcn@latest add code-block",
  },
  {
    title: "components/search.tsx",
    language: "tsx",
    lineNumbers: true,
    diff: true,
    code: ` export function Search() {
   const [query, setQuery] = React.useState("")
-  const results = useSearch(query)
+  const debounced = useDebounce(query, 300)
+  const results = useSearch(debounced)

   return <SearchResults results={results} />
 }`,
  },
  {
    title: "app/api/chat/route.ts",
    language: "ts",
    lineNumbers: true,
    highlight: [5, 6, 7, 8],
    code: `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`,
  },
  {
    title: ".env.local",
    language: "bash",
    code: "AI_GATEWAY_API_KEY=your-api-key",
  },
]

async function StreamingBlock({ block }: { block: (typeof blocks)[number] }) {
  const rows = block.code.split("\n")
  const source = block.diff
    ? rows.map((row) => row.slice(1)).join("\n")
    : block.code
  const lines = await highlightCode(source, block.language)

  const getVariant = (index: number) => {
    if (block.diff && rows[index]!.startsWith("+")) {
      return "added"
    }

    if (block.diff && rows[index]!.startsWith("-")) {
      return "removed"
    }

    return block.highlight?.includes(index) ? "highlighted" : "default"
  }

  return (
    <CodeBlock data-language={block.language}>
      {block.title && (
        <CodeBlockHeader>
          <CodeBlockTitle>{block.title}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={source} />
          </CodeBlockActions>
        </CodeBlockHeader>
      )}
      <CodeBlockContent lineNumbers={block.lineNumbers}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index} variant={getVariant(index)}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

export default function CodeBlockStreaming() {
  return (
    <div class="flex w-full max-w-md flex-col gap-4" use={streamCode}>
      {blocks.map((block) => (
        <StreamingBlock block={block} />
      ))}
      <Button variant="outline" size="sm" class="self-start" data-replay>
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  )
}
