import {
  Example,
  ExampleWrapper,
} from "./example";
import { highlightCode } from "@statosphere/ui/lib/highlight-code";
import { Button } from "@statosphere/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@statosphere/ui/code-block";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@statosphere/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@statosphere/ui/tabs";
import { Icon } from "@statosphere/ui/icons";

const build = `$ pnpm build
> stato build

index.html        4210 B HTML     0 B script
about/index.html  3154 B HTML     0 B script
films/index.html  9874 B HTML  1630 B script (812 B gzip)
  chunks    _stato/films-K4XQ7TBN.js`

const install = `$ pnpm add statosphere @statosphere/ui shiki
Progress: resolved 412, reused 398, downloaded 14, added 14, done
dependencies:
+ @statosphere/ui 0.1.0
+ shiki 4.0.0
+ statosphere 0.12.2
Done in 2.8s using pnpm v10.18.0`

const error = `TypeError: Cannot read properties of undefined (reading 'map')
    at toItems (src/data/posts.ts:18:22)
    at feed (src/pages/feed.json.ts:5:17)
    at renderPage (src/data/render.ts:42:13)`

const source = `import { posts } from "../data/posts"

export default function feed({ site }: { site: string }) {
  const recent = posts.slice(0, 20)

  const items = recent.map((post) => ({
    url: new URL("/posts/" + post.slug + "/", site).href,
    title: post.title,
  }))

  return JSON.stringify({ title: "Posts", items })
}`

const chat = `import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Message {
  id: number
  text: string
}

export function Chat() {
  let input = $state("")
  let messages = $state<Message[]>([])

  function send(event: SubmitEvent) {
    event.preventDefault()
    messages = [...messages, { id: messages.length, text: input }]
    input = ""
  }

  return (
    <div class="flex flex-col gap-4">
      {messages.map((message) => (
        <p key={message.id}>{message.text}</p>
      ))}
      <form class="flex gap-2" onSubmit={send}>
        <Input
          aria-label="Message"
          value={input}
          onInput={(event) => (input = event.currentTarget.value)}
        />
        <Button type="submit" disabled={input.trim() === ""}>
          Send
        </Button>
      </form>
    </div>
  )
}`

const diff = [
  { variant: "default", text: "export function Greeting({ name }: Props) {" },
  { variant: "removed", text: "  return <p>Hello, {name}</p>" },
  {
    variant: "added",
    text: '  return <p class="text-sm">Hello, {name}!</p>',
  },
  { variant: "default", text: "}" },
] as const

const log = Array.from(
  { length: 40 },
  (_, index) =>
    `[${String(index + 1).padStart(2, "0")}] GET /api/chat 200 in ${12 + ((index * 7) % 40)}ms`
).join("\n")

export default function CodeBlockExample() {
  return (
    <ExampleWrapper class="md:grid-cols-1">
      <CodeBlockPlain />
      <CodeBlockWrap />
      <CodeBlockLineNumbers />
      <CodeBlockWithHeader />
      <CodeBlockWithActions />
      <CodeBlockDestructive />
      <CodeBlockDiff />
      <CodeBlockHighlightedLines />
      <CodeBlockHeight />
      <CodeBlockShowMore />
      <CodeBlockShowMoreScroll />
      <CodeBlockHighlighted />
      <CodeBlockEmpty />
      <CodeBlockSmall />
      <CodeBlockSmallDestructive />
      <CodeBlockTypeset />
      <CodeBlockWrapLineNumbers />
      <CodeBlockStartLine />
      <CodeBlockDiffWrap />
      <CodeBlockHeaderEdges />
      <CodeBlockSmallest />
      <CodeBlockSmallCombinations />
      <CodeBlockLanguages />
      <CodeBlockInCard />
      <CodeBlockTabs />
      <CodeBlockRtl />
    </ExampleWrapper>
  );
}

function CodeBlockPlain() {
  return (
    <Example title="Plain">
      <CodeBlock>
        <CodeBlockContent>{build}</CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockWrap() {
  return (
    <Example title="Wrap">
      <CodeBlock>
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

async function CodeBlockLineNumbers() {
  const lines = await highlightCode(source, "ts")

  return (
    <Example title="Line Numbers">
      <CodeBlock>
        <CodeBlockContent lineNumbers>
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockWithHeader() {
  return (
    <Example title="Header">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <Icon
              lucide="TerminalIcon"
              tabler="IconTerminal"
              hugeicons="ComputerTerminal01Icon"
              phosphor="TerminalIcon"
              remixicon="RiTerminalBoxLine"
            />
            Terminal
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={install} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent>{install}</CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockDestructive() {
  return (
    <Example title="Destructive">
      <CodeBlock variant="destructive">
        <CodeBlockHeader>
          <CodeBlockTitle>Error</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={error} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

async function CodeBlockDiff() {
  const lines = await highlightCode(
    diff.map((line) => line.text).join("\n"),
    "tsx"
  )

  return (
    <Example title="Diff">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/components/greeting.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>
          {lines.map((line, index) => (
            <CodeBlockLine variant={diff[index]?.variant}>
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

async function CodeBlockHighlightedLines() {
  const lines = await highlightCode(source, "ts")

  return (
    <Example title="Highlighted Lines">
      <CodeBlock>
        <CodeBlockContent lineNumbers>
          {lines.map((line, index) => (
            <CodeBlockLine
              variant={index >= 5 && index <= 8 ? "highlighted" : "default"}
            >
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockHeight() {
  return (
    <Example title="Height">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>Logs</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={log} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent class="max-h-48 scroll-fade-y">
          {log}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

async function CodeBlockHighlighted() {
  const lines = await highlightCode(source, "ts")

  return (
    <Example title="Syntax Highlighting">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <Icon
              lucide="FileCodeIcon"
              tabler="IconFileCode"
              hugeicons="CodeIcon"
              phosphor="FileCodeIcon"
              remixicon="RiFileCodeLine"
            />
            src/pages/feed.json.ts
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={source} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockEmpty() {
  return (
    <Example title="Empty">
      <CodeBlock>
        <CodeBlockContent>{""}</CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockSmall() {
  return (
    <Example title="Small">
      <CodeBlock size="sm">
        <CodeBlockHeader>
          <CodeBlockTitle>
            <Icon
              lucide="TerminalIcon"
              tabler="IconTerminal"
              hugeicons="ComputerTerminal01Icon"
              phosphor="TerminalIcon"
              remixicon="RiTerminalBoxLine"
            />
            pnpm add statosphere @statosphere/ui shiki
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={install} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap>{install}</CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockSmallDestructive() {
  return (
    <Example title="Small Destructive">
      <CodeBlock size="sm" variant="destructive">
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

async function CodeBlockTypeset() {
  const lines = await highlightCode(source, "ts")
  const command = await highlightCode("npx statosphere build", "bash")

  return (
    <Example title="Typeset">
      <div class="typeset max-w-2xl">
        <h3>Publish a feed</h3>
        <p>
          Create a file in <code>src/pages</code> with a second ending. Its
          default export returns the text of the file, and the build writes it
          to <code>/feed.json</code>.
        </p>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>
              <Icon
                lucide="FileCodeIcon"
                tabler="IconFileCode"
                hugeicons="CodeIcon"
                phosphor="FileCodeIcon"
                remixicon="RiFileCodeLine"
              />
              src/pages/feed.json.ts
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers>
            {lines.map((line, index) => (
              <CodeBlockLine>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
        <p>Then build the site.</p>
        <CodeBlock>
          <CodeBlockContent>
            {command.map((line, index) => (
              <CodeBlockLine>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
        <p>
          The feed is a plain file, so any static host can serve it.
        </p>
      </div>
    </Example>
  );
}

async function CodeBlockWithActions() {
  let wrap = $state(false);
  const lines = await highlightCode(source, "ts")

  return (
    <Example title="Actions">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/pages/feed.json.ts</CodeBlockTitle>
          <CodeBlockActions>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Wrap lines"
              aria-pressed={wrap}
              class="aria-pressed:text-foreground"
              onClick={() => (wrap = !wrap)}
            >
              <Icon
                lucide="WrapTextIcon"
                tabler="IconTextWrap"
                hugeicons="TextWrapIcon"
                phosphor="ArrowUDownLeftIcon"
                remixicon="RiTextWrap"
              />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Download"
              onClick={() => download(source, "feed.json.ts")}
            >
              <Icon
                lucide="DownloadIcon"
                tabler="IconDownload"
                hugeicons="Download01Icon"
                phosphor="DownloadSimpleIcon"
                remixicon="RiDownloadLine"
              />
            </Button>
            <CodeBlockCopyButton value={source} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap={wrap} lineNumbers>
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function download(code: string, filename: string) {
  const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

async function CodeBlockShowMore() {
  let expanded = $state(false);
  const lines = await highlightCode(chat, "tsx")
  const id = $id()

  return (
    <Example title="Show More" data-expanded={expanded}>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/components/chat.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={chat} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent
          id={id}
          lineNumbers
          class="not-in-data-expanded:max-h-64 not-in-data-expanded:scroll-fade-y not-in-data-expanded:overflow-y-hidden"
        >
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
        <CodeBlockFooter class="justify-center">
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => (expanded = !expanded)}
          >
            <Icon
              lucide="ChevronDownIcon"
              tabler="IconChevronDown"
              hugeicons="ArrowDown01Icon"
              phosphor="CaretDownIcon"
              remixicon="RiArrowDownSLine"
              class="transition-transform in-aria-expanded:rotate-180 aria-expanded:rotate-180"
            />
            {expanded ? "Show less" : "Show more"}
          </Button>
        </CodeBlockFooter>
      </CodeBlock>
    </Example>
  );
}

async function CodeBlockShowMoreScroll() {
  let expanded = $state(false);
  const lines = await highlightCode(chat, "tsx")
  const id = $id()

  return (
    <Example title="Show More with Max Height" data-expanded={expanded}>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/components/chat.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={chat} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent
          id={id}
          lineNumbers
          class="not-in-data-expanded:max-h-64 not-in-data-expanded:scroll-fade-y not-in-data-expanded:overflow-y-hidden in-data-expanded:max-h-96 in-data-expanded:scroll-fade-y"
        >
          {lines.map((line) => (
            <CodeBlockLine>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
        <CodeBlockFooter class="justify-center">
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => (expanded = !expanded)}
          >
            <Icon
              lucide="ChevronDownIcon"
              tabler="IconChevronDown"
              hugeicons="ArrowDown01Icon"
              phosphor="CaretDownIcon"
              remixicon="RiArrowDownSLine"
              class="transition-transform in-aria-expanded:rotate-180 aria-expanded:rotate-180"
            />
            {expanded ? "Show less" : "Show more"}
          </Button>
        </CodeBlockFooter>
      </CodeBlock>
    </Example>
  );
}

const middle = `  const films = await loadFilms()
  const recent = films
    .filter((film) => film.year >= 2020)
    .toSorted((a, b) => b.year - a.year)

  return (
    <main>
      <FilmList films={recent} />
    </main>
  )
}`

const longDiff = [
  { variant: "default", text: "export default function projects({ site }: { site: string }) {" },
  {
    variant: "removed",
    text: '  const items = all.map((project) => ({ name: project.name, url: "https://example.com/projects/" + project.slug + "/" }))',
  },
  {
    variant: "added",
    text: '  const items = all.map((project) => ({ name: project.name, url: new URL("/projects/" + project.slug + "/", site).href }))',
  },
  {
    variant: "added",
    text: '  const owners = [...new Set(all.map((project) => project.owner))]',
  },
  {
    variant: "default",
    text: "  return JSON.stringify({ items, owners })",
  },
  { variant: "default", text: "}" },
] as const

const samples = [
  {
    language: "json",
    title: "package.json",
    code: `{
  "name": "acme-site",
  "scripts": { "dev": "stato dev --port 3000" },
  "dependencies": { "statosphere": "^0.12.2", "@statosphere/ui": "^0.2.0" }
}`,
  },
  {
    language: "css",
    title: "src/styles.css",
    code: `@import "tailwindcss";

:root {
  --radius: 0.625rem;
}`,
  },
  {
    language: "python",
    title: "main.py",
    code: `def greet(name: str) -> str:
    return f"Hello, {name}!"`,
  },
  {
    language: "text",
    title: "notes.txt",
    code: "An unknown language renders as plain lines.",
  },
]

const ansi = `$ pnpm test
\x1b[32m✓\x1b[39m src/format.test.ts \x1b[2m(4 tests)\x1b[22m
\x1b[31m✗\x1b[39m src/stream.test.ts \x1b[2m(3 tests | 1 failed)\x1b[22m

Tests  \x1b[31m1 failed\x1b[39m | \x1b[32m6 passed\x1b[39m (7)`

const files = [
  { id: "feed", title: "src/pages/feed.json.ts", language: "ts", code: source },
  { id: "chat", title: "src/components/chat.tsx", language: "tsx", code: chat },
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

async function Highlighted({
  code,
  language,
  ...props
}: Omit<Parameters<typeof CodeBlockContent>[0], "children"> & {
  code: string
  language: string
}) {
  const lines = await highlightCode(code, language)

  return (
    <CodeBlockContent {...props}>
      {lines.map((line, index) => (
        <CodeBlockLine>{line}</CodeBlockLine>
      ))}
    </CodeBlockContent>
  );
}

function CodeBlockWrapLineNumbers() {
  return (
    <Example title="Wrap and Line Numbers">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/components/chat.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <Highlighted code={chat} language="tsx" wrap lineNumbers />
      </CodeBlock>
    </Example>
  );
}

function CodeBlockStartLine() {
  return (
    <Example title="Start Line">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/pages/films/index.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <Highlighted code={middle} language="tsx" lineNumbers startLine={995} />
      </CodeBlock>
    </Example>
  );
}

async function CodeBlockDiffWrap() {
  const lines = await highlightCode(
    longDiff.map((line) => line.text).join("\n"),
    "ts"
  )

  return (
    <Example title="Diff, Wrap and Highlighting">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>src/pages/projects.json.ts</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent wrap lineNumbers startLine={12}>
          {lines.map((line, index) => (
            <CodeBlockLine variant={longDiff[index]?.variant}>
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  );
}

function CodeBlockHeaderEdges() {
  return (
    <Example title="Header Edges">
      <div class="flex flex-col gap-4">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>Title only</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent>
            {'console.log("title, no actions")'}
          </CodeBlockContent>
        </CodeBlock>
        <CodeBlock>
          <CodeBlockActions>
            <CodeBlockCopyButton value={install} />
          </CodeBlockActions>
          <CodeBlockContent>{install}</CodeBlockContent>
        </CodeBlock>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>
              <Icon
                lucide="FileCodeIcon"
                tabler="IconFileCode"
                hugeicons="CodeIcon"
                phosphor="FileCodeIcon"
                remixicon="RiFileCodeLine"
              />
              apps/web/src/pages/dashboard/settings/organizations/[organization]/members/invitations/index.tsx
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent>
            {"export default function Page() {}"}
          </CodeBlockContent>
        </CodeBlock>
      </div>
    </Example>
  );
}

function CodeBlockSmallest() {
  return (
    <Example title="Single Line and Empty">
      <div class="flex flex-col gap-4">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>Install</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value="npx @statosphere/ui-cli@latest add code-block" />
            </CodeBlockActions>
          </CodeBlockHeader>
          <Highlighted
            code="npx @statosphere/ui-cli@latest add code-block"
            language="bash"
          />
        </CodeBlock>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>output.log</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent>{""}</CodeBlockContent>
        </CodeBlock>
        <CodeBlock>
          <Highlighted code="pnpm dev" language="bash" />
        </CodeBlock>
      </div>
    </Example>
  );
}

async function CodeBlockSmallCombinations() {
  const lines = await highlightCode(
    diff.map((line) => line.text).join("\n"),
    "tsx"
  )

  return (
    <Example title="Small Combinations">
      <div class="flex flex-col gap-4">
        <CodeBlock size="sm">
          <CodeBlockHeader>
            <CodeBlockTitle>src/components/greeting.tsx</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers>
            {lines.map((line, index) => (
              <CodeBlockLine variant={diff[index]?.variant}>
                {line}
              </CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
        <CodeBlock size="sm">
          <Highlighted
            code={source}
            language="ts"
            lineNumbers
            startLine={995}
          />
        </CodeBlock>
      </div>
    </Example>
  );
}

async function CodeBlockLanguages() {
  const lines = await highlightCode(ansi, "ansi")

  return (
    <Example title="Languages">
      <div class="flex flex-col gap-4">
        {samples.map((sample) => (
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>{sample.title}</CodeBlockTitle>
            </CodeBlockHeader>
            <Highlighted code={sample.code} language={sample.language} />
          </CodeBlock>
        ))}
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>ANSI</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent wrap>
            {lines.map((line, index) => (
              <CodeBlockLine>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
      </div>
    </Example>
  );
}

function CodeBlockInCard() {
  return (
    <Example title="Card and Dialog">
      <div class="flex flex-col items-start gap-4">
        <Card class="w-full">
          <CardHeader>
            <CardTitle>Install the components</CardTitle>
            <CardDescription>Add the packages to your project.</CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock>
              <CodeBlockHeader>
                <CodeBlockTitle>Terminal</CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value="pnpm add statosphere @statosphere/ui shiki" />
                </CodeBlockActions>
              </CodeBlockHeader>
              <Highlighted
                code="pnpm add statosphere @statosphere/ui shiki"
                language="bash"
              />
            </CodeBlock>
          </CardContent>
        </Card>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            View file
          </DialogTrigger>
          <DialogContent class="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>src/pages/feed.json.ts</DialogTitle>
              <DialogDescription>
                The file that writes the feed.
              </DialogDescription>
            </DialogHeader>
            <CodeBlock>
              <Highlighted code={source} language="ts" lineNumbers />
            </CodeBlock>
          </DialogContent>
        </Dialog>
      </div>
    </Example>
  );
}

function CodeBlockTabs() {
  return (
    <Example title="Tabs">
      <Tabs defaultValue="feed">
        <TabsList>
          {files.map((file) => (
            <TabsTrigger value={file.id}>
              {file.title.split("/").at(-1)}
            </TabsTrigger>
          ))}
        </TabsList>
        {files.map((file) => (
          <TabsContent value={file.id}>
            <CodeBlock>
              <CodeBlockHeader>
                <CodeBlockTitle>{file.title}</CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={file.code} />
                </CodeBlockActions>
              </CodeBlockHeader>
              <Highlighted
                code={file.code}
                language={file.language}
                lineNumbers
              />
            </CodeBlock>
          </TabsContent>
        ))}
      </Tabs>
    </Example>
  );
}

function CodeBlockRtl() {
  return (
    <Example title="RTL">
      <div dir="rtl" class="flex flex-col gap-3 text-sm">
        <p>أنشئ ملف الخلاصة وأعد نصها.</p>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>src/pages/feed.json.ts</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <Highlighted code={source} language="ts" lineNumbers />
        </CodeBlock>
      </div>
    </Example>
  );
}
