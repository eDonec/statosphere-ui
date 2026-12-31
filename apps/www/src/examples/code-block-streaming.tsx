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
    title: "src/lib/matching.ts",
    language: "ts",
    lineNumbers: true,
    code: `export function matching(films: Film[], query: string) {
  const word = query.toLowerCase()

  if (word === "") {
    return films
  }

  return films.filter((film) => film.title.toLowerCase().includes(word))
}`,
  },
  {
    language: "bash",
    code: "npx @statosphere/ui-cli@latest add code-block",
  },
  {
    title: "src/components/search.tsx",
    language: "tsx",
    lineNumbers: true,
    diff: true,
    code: ` export function Search({ films }: { films: Film[] }) {
   let query = $state("")
-  const results = $derived(films.filter((film) => film.title === query))
+  const word = $derived(query.trim())
+  const results = $derived(matching(films, word))

   return <SearchResults results={results} />
 }`,
  },
  {
    title: "src/pages/feed.json.ts",
    language: "ts",
    lineNumbers: true,
    highlight: [5, 6, 7, 8],
    code: `import { posts } from "../data/posts"

export default function feed() {
  const recent = posts.slice(0, 20)

  const items = recent.map((post) => ({
    title: post.title,
    date: post.date,
  }))

  return JSON.stringify({ title: "Posts", items })
}`,
  },
  {
    language: "bash",
    title: "Terminal",
    code: "npx statosphere build",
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
