import type { GrammarState, HighlighterCore } from "shiki/core";

export interface Token {
  content: string;
  style: { "--shiki-light": string; "--shiki-dark": string };
}

export interface Highlighter {
  highlight(code: string, state?: GrammarState): { lines: Token[][]; state: GrammarState | undefined };
}

const languages = {
  bash: () => import("shiki/langs/shellscript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
};

type Language = keyof typeof languages;

const aliases: Record<string, Language> = {
  js: "javascript",
  md: "markdown",
  py: "python",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash",
};

let shared: Promise<HighlighterCore> | undefined;

async function start() {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
  ]);
  return createHighlighterCore({
    themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
}

function languageOf(name: string): Language | "ansi" | undefined {
  const lower = name.toLowerCase();
  if (lower === "ansi") return lower;
  return Object.hasOwn(languages, lower) ? (lower as Language) : aliases[lower];
}

export async function loadHighlighter(language: string): Promise<Highlighter | null> {
  const lang = languageOf(language);
  if (!lang) return null;

  shared ??= start();
  const shiki = await shared;
  if (lang !== "ansi") await shiki.loadLanguage(languages[lang]);

  return {
    highlight(code, state) {
      const tokenize = (text: string) =>
        shiki.codeToTokens(text, {
          lang,
          themes: { light: "github-light", dark: "github-dark" },
          defaultColor: false,
          grammarState: state,
          tokenizeTimeLimit: 0,
        }).tokens;
      const tokens = lang === "ansi" ? code.split("\n").flatMap(tokenize) : tokenize(code);

      return {
        lines: tokens.map((line) => line.map(({ content, htmlStyle }) => ({ content, style: htmlStyle as Token["style"] }))),
        state: shiki.getLastGrammarState(tokens),
      };
    },
  };
}
