import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
} from "@statosphere/ui/code-block"

const output = `$ pnpm add statosphere @statosphere/ui shiki
Progress: resolved 412, reused 398, downloaded 14, added 14, done
dependencies:
+ @statosphere/ui 0.1.0
+ shiki 4.0.0
+ statosphere 0.12.2
Done in 2.8s using pnpm v10.18.0`

export default function CodeBlockFloatingActions() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockActions>
          <CodeBlockCopyButton value={output} />
        </CodeBlockActions>
        <CodeBlockContent>{output}</CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
