import { DownloadIcon, FileCodeIcon, WrapTextIcon } from "@statosphere/ui/icons/lucide"

import { highlightCode } from "@statosphere/ui/lib/highlight-code"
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

const code = `import { posts } from "../data/posts"

export default function feed({ site }: { site: string }) {
  const recent = posts.slice(0, 20)

  const items = recent.map((post) => ({
    url: new URL("/posts/" + post.slug + "/", site).href,
    summary: post.summary ?? "No summary yet. Open the post to read all of it.",
    title: post.title,
  }))

  return JSON.stringify({ title: "Posts", items })
}`

function download(value: string, filename: string) {
  const url = URL.createObjectURL(new Blob([value], { type: "text/plain" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export default async function CodeBlockDemo() {
  let wrap = $state(false)
  const lines = await highlightCode(code, "ts")

  return (
    <div class="w-full max-w-lg">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <FileCodeIcon />
            src/pages/feed.json.ts
          </CodeBlockTitle>
          <CodeBlockActions>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Wrap lines"
              aria-pressed={wrap}
              class="aria-pressed:text-foreground"
              onClick={() => (wrap = !wrap)}
            >
              <WrapTextIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Download"
              onClick={() => download(code, "feed.json.ts")}
            >
              <DownloadIcon />
            </Button>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap={wrap} lineNumbers>
          {lines.map((line, index) => (
            <CodeBlockLine key={index}
              variant={index >= 5 && index <= 9 ? "highlighted" : "default"}
            >
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
