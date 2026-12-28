import { TerminalIcon } from "@statosphere/ui/icons/lucide"

import { Translation } from "../lib/language"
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

const texts = {
  en: {
    description: "Install the packages, then start the dev server.",
    title: "Terminal",
  },
  ar: {
    description: "ثبّت الحزم، ثم شغّل خادم التطوير.",
    title: "الطرفية",
  },
  he: {
    description: "התקן את החבילות, ואז הפעל את שרת הפיתוח.",
    title: "מסוף",
  },
}

const code = `pnpm add ai @ai-sdk/react zod
pnpm dev`

export default async function CodeBlockRtl() {
  const { language, dir } = $use(Translation)
  const t = texts[language]
  const lines = await highlightCode(code, "bash")

  return (
    <div class="flex w-full max-w-md flex-col gap-3 text-sm" dir={dir}>
      <p>{t.description}</p>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <TerminalIcon />
            {t.title}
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
    </div>
  )
}
