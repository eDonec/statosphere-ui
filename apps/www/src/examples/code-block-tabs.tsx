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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@statosphere/ui/tabs"

const files = [
  {
    id: "feed",
    title: "src/pages/feed.json.ts",
    language: "ts",
    code: `import { posts } from "../data/posts"

export default function feed() {
  const items = posts.map((post) => ({ title: post.title, date: post.date }))

  return JSON.stringify({ title: "Posts", items })
}`,
  },
  {
    id: "posts",
    title: "src/components/posts.tsx",
    language: "tsx",
    code: `import { posts } from "../data/posts"

export function Posts() {
  const recent = posts.slice(0, 5)

  return <PostList posts={recent} />
}`,
  },
  {
    id: "config",
    title: "stato.config.ts",
    language: "ts",
    code: `import { defineConfig } from "statosphere"

export default defineConfig({
  site: "https://example.com",
})`,
  },
]

async function FileCode({ code, language }: { code: string; language: string }) {
  const lines = await highlightCode(code, language)

  return (
    <CodeBlockContent lineNumbers>
      {lines.map((line) => (
        <CodeBlockLine>{line}</CodeBlockLine>
      ))}
    </CodeBlockContent>
  )
}

export default function CodeBlockTabs() {
  return (
    <Tabs defaultValue="feed" class="w-full max-w-md">
      <TabsList>
        {files.map((file) => (
          <TabsTrigger key={file.id} value={file.id}>
            {file.title.split("/").at(-1)}
          </TabsTrigger>
        ))}
      </TabsList>
      {files.map((file) => (
        <TabsContent key={file.id} value={file.id}>
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>{file.title}</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={file.code} />
              </CodeBlockActions>
            </CodeBlockHeader>
            <FileCode code={file.code} language={file.language} />
          </CodeBlock>
        </TabsContent>
      ))}
    </Tabs>
  )
}
