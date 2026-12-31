import { FileCodeIcon } from "@statosphere/ui/icons/lucide"

import { highlightCode } from "@statosphere/ui/lib/highlight-code"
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

export default function feed() {
  const items = posts.map((post) => ({ title: post.title, date: post.date }))

  return JSON.stringify({ title: "Posts", items })
}`

export default async function CodeBlockTypeset() {
  const lines = await highlightCode(code, "ts")

  return (
    <div class="typeset w-full max-w-md">
      <h3>Publish a feed</h3>
      <p>
        Create a file in <code>src/pages</code> with a second ending. Its
        default export returns the text of the file.
      </p>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <FileCodeIcon />
            src/pages/feed.json.ts
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
      <p>
        The build calls <code>feed</code> once and writes the result to{" "}
        <code>/feed.json</code>.
      </p>
    </div>
  )
}
