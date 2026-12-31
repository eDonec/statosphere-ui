import { Button } from "@statosphere/ui/button";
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
import { highlightCode } from "@statosphere/ui/lib/highlight-code";
import { record } from "../record";
import stream from "../stream.client";

const code = 'const a = "<b>" & 1\n\nexport default a';

const Copying = () => (
  <CodeBlock>
    <CodeBlockHeader>
      <CodeBlockTitle>a.ts</CodeBlockTitle>
      <CodeBlockActions>
        <CodeBlockCopyButton value={code} />
      </CodeBlockActions>
    </CodeBlockHeader>
    <CodeBlockContent>{code}</CodeBlockContent>
  </CodeBlock>
);

const Handler = () => (
  <CodeBlockCopyButton value={code} onClick={(event) => record("click", event.currentTarget.hasAttribute("data-copied"))} />
);

const Rendered = () => (
  <div>
    <CodeBlockCopyButton value={code} nativeButton={false} render={<a href="#there" />} onClick={() => record("click")} />
    <CodeBlockCopyButton value={code} render={<button data-mine="" />} />
    <CodeBlockCopyButton value={code} nativeButton={false} render={<span />} disabled />
  </div>
);

function Disabled() {
  let disabled = $state(true);
  return (
    <div>
      <CodeBlockCopyButton value={code} disabled={disabled} />
      <Button onClick={() => (disabled = !disabled)}>Toggle</Button>
    </div>
  );
}

function Wrap() {
  let wrap = $state(false);
  return (
    <div class="w-60">
      <Button aria-pressed={wrap} onClick={() => (wrap = !wrap)}>
        Wrap
      </Button>
      <CodeBlock>
        <CodeBlockContent wrap={wrap}>{"word ".repeat(40)}</CodeBlockContent>
      </CodeBlock>
    </div>
  );
}

const Floating = () => (
  <CodeBlock>
    <CodeBlockActions>
      <CodeBlockCopyButton value={code} />
    </CodeBlockActions>
    <CodeBlockContent>{code}</CodeBlockContent>
  </CodeBlock>
);

const Numbered = () => (
  <CodeBlock>
    <CodeBlockContent lineNumbers startLine={99}>
      {code.split("\n").map((line) => (
        <CodeBlockLine>{line}</CodeBlockLine>
      ))}
    </CodeBlockContent>
  </CodeBlock>
);

const NumberedText = () => (
  <CodeBlock>
    <CodeBlockContent lineNumbers>{`${code}\n`}</CodeBlockContent>
  </CodeBlock>
);

const Parts = () => (
  <div dir="rtl">
    <CodeBlock variant="destructive" size="sm" class="gap-9">
      <CodeBlockContent tabindex={-1} class="max-h-20">
        <CodeBlockLine variant="added">+</CodeBlockLine>
        <CodeBlockLine variant="removed">-</CodeBlockLine>
        <CodeBlockLine variant="highlighted">!</CodeBlockLine>
      </CodeBlockContent>
      <CodeBlockFooter>Foot</CodeBlockFooter>
    </CodeBlock>
  </div>
);

async function Highlighted() {
  const languages = [
    ["ts", "const a = 1\n// done\n"],
    ["TypeScript", "const a = 1"],
    ["ansi", "\u001b[31mred\nplain\u001b[0m"],
    ["text", "const a = 1\nb\n"],
  ] as const;
  const blocks = await Promise.all(languages.map(async ([language, text]) => ({ language, lines: await highlightCode(text, language) })));
  return (
    <div>
      {blocks.map(({ language, lines }) => (
        <CodeBlock data-testid={language}>
          <CodeBlockContent>
            {lines.map((line) => (
              <CodeBlockLine>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
      ))}
    </div>
  );
}

const Streamed = () => <pre use={stream} />;

export { Copying, Disabled, Floating, Handler, Highlighted, Numbered, NumberedText, Parts, Rendered, Streamed, Wrap };
