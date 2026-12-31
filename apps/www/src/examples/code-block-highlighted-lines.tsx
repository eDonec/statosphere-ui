import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockLine,
} from "@statosphere/ui/code-block"

const code = `import { defineConfig } from "statosphere"

export default defineConfig({
  site: "https://example.com",
  speculation: true,
  redirects: { "/movies/": "/films/" },
  budgets: { component: 3000 },
})`

const highlighted = [3, 4]

export default function CodeBlockHighlightedLines() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockContent lineNumbers>
          {code.split("\n").map((line, index) => (
            <CodeBlockLine key={index}
              variant={highlighted.includes(index) ? "highlighted" : "default"}
            >
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
