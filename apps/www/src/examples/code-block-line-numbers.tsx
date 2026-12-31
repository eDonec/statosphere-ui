import { CodeBlock, CodeBlockContent } from "@statosphere/ui/code-block"

const code = `{
  "name": "chat",
  "private": true,
  "scripts": {
    "dev": "stato dev",
    "build": "stato build"
  }
}`

export default function CodeBlockLineNumbers() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockContent lineNumbers>{code}</CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
