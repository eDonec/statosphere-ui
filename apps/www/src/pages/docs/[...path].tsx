import { Head, type PageProps } from "statosphere";
import { pages } from "docs:content";
import { Article } from "../../../docs-engine/components/page";

export const paths = () => pages.filter(({ slug }) => slug !== "" && slug !== "changelog").map(({ slug }) => ({ params: { path: slug }, props: { slug } }));

export default function DocsPage({ props, url }: PageProps<typeof paths>) {
  const page = pages.find(({ slug }) => slug === props.slug);
  if (!page) throw new Error(`There is no page ${props.slug}`);
  return (
    <>
      <Head>
        <title>{`${page.meta.title} - StatoSphere UI`}</title>
        <meta name="description" content={page.meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={page.meta.title} />
        <meta property="og:description" content={page.meta.description} />
        <meta property="og:url" content={url.href} />
        <link rel="alternate" type="text/markdown" href={`${url.origin}/docs/${page.slug}.md`} />
      </Head>
      <Article page={page} address={url.href} />
    </>
  );
}
