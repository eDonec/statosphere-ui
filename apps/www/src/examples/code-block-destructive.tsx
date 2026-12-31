import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@statosphere/ui/code-block"

const error = `TypeError: Cannot read properties of undefined (reading 'map')
    at toItems (src/data/posts.ts:18:22)
    at feed (src/pages/feed.json.ts:5:17)`

export default function CodeBlockDestructive() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock variant="destructive">
        <CodeBlockHeader>
          <CodeBlockTitle>Error</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={error} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
