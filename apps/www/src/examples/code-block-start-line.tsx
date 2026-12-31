import { highlightCode } from "@statosphere/ui/lib/highlight-code"
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@statosphere/ui/code-block"

const code = `  const films = await loadFilms()
  const recent = films
    .filter((film) => film.year >= 2020)
    .toSorted((a, b) => b.year - a.year)

  return (
    <main>
      <FilmList films={recent} />
    </main>
  )
}`

export default async function CodeBlockStartLine() {
  const lines = await highlightCode(code, "tsx")

  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/pages/films/index.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers startLine={995}>
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
