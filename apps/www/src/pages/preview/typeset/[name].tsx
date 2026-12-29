import { type PageProps, raw } from "statosphere";
import { Meta } from "../../../shell/meta";
import { All } from "../../../styles/all";
import { ARTICLE_HTML } from "../../../typeset/contents/article";
import { CHANGELOG_HTML } from "../../../typeset/contents/changelog";
import { CHAT_HTML, CHAT_QUESTION } from "../../../typeset/contents/chat";
import { DOCS_HTML } from "../../../typeset/contents/docs";
import { NOTES_HTML } from "../../../typeset/contents/notes";
import { contents, DEFAULTS, widthOf } from "../../../typeset/params";

const html = { docs: DOCS_HTML, chat: CHAT_HTML, article: ARTICLE_HTML, changelog: CHANGELOG_HTML, notes: NOTES_HTML };

export const paths = () => contents.map(({ value, label }) => ({ params: { name: value }, props: { name: value, label } }));

export default ({ props: { name, label } }: PageProps<typeof paths>) => (
  <main class="flex min-h-svh justify-center px-6 pt-8 pb-24 font-sans md:pt-24 md:pb-32">
    <Meta title={label} description="Rendered markdown in a typeset, to see the values at work." picture="site" />
    <All />
    <div class="w-full" style={{ "font-size": `var(--size, ${DEFAULTS.scale}px)`, "max-width": `var(--measure, ${widthOf(DEFAULTS.measure)})` }}>
      <div class={name === "chat" ? "flex w-full flex-col gap-10" : undefined}>
        {name === "chat" ? <div class="ml-auto w-fit max-w-[65%] rounded-3xl bg-muted px-4 py-2.5">{CHAT_QUESTION}</div> : null}
        <div class="typeset w-full" style={{ "--typeset-leading": `var(--leading, ${DEFAULTS.leading})`, "--typeset-flow": `var(--flow, ${DEFAULTS.flow})` }}>
          {raw(html[name])}
        </div>
      </div>
    </div>
  </main>
);
