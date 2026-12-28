import { Head, type PageProps } from "statosphere";
import { pages } from "docs:content";
import { Article } from "../../../docs-engine/components/page";

export default function Introduction({ url }: PageProps) {
  const page = pages.find(({ slug }) => slug === "");
  if (!page) throw new Error("There is no introduction");
  return (
    <>
      <Head>
        <title>{`${page.meta.title} - StatoSphere UI`}</title>
        <meta name="description" content={page.meta.description} />
      </Head>
      <Article page={page} address={url.href} />
    </>
  );
}
