import type { PageProps } from "statosphere";
import { pages } from "docs:content";
import { PageHead } from "../../../docs-engine/components/meta";
import { Article } from "../../../docs-engine/components/page";
import { find } from "../../compare/data";
import { Strip } from "../../compare/strip";
import { Nova } from "../../styles/nova";

export const paths = () => pages.filter(({ slug }) => slug !== "" && slug !== "changelog").map(({ slug }) => ({ params: { path: slug }, props: { slug } }));

export default function DocsPage({ props, url }: PageProps<typeof paths>) {
  const page = pages.find(({ slug }) => slug === props.slug);
  if (!page) throw new Error(`There is no page ${props.slug}`);
  const row = page.slug.startsWith("components/") ? find(page.slug.slice("components/".length)) : undefined;
  return (
    <>
      <PageHead page={page} />
      <Nova />
      <Article page={page} address={url.href}>
        {row ? <Strip row={row} /> : null}
      </Article>
    </>
  );
}
