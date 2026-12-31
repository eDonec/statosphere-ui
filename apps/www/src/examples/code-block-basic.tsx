import { CodeBlock, CodeBlockContent } from "@statosphere/ui/code-block"

const output = `$ pnpm build
> stato build

index.html        4210 B HTML     0 B script
about/index.html  3154 B HTML     0 B script
films/index.html  9874 B HTML  1630 B script (812 B gzip)
  chunks    _stato/films-K4XQ7TBN.js`

export default function CodeBlockBasic() {
  return (
    <div class="w-full max-w-md">
      <CodeBlock>
        <CodeBlockContent>{output}</CodeBlockContent>
      </CodeBlock>
    </div>
  )
}
