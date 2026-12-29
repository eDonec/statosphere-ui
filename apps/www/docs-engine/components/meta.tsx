import { Head } from "statosphere";
import type { Page } from "../model";
import { site } from "../site";

export function PageHead({ page, title = page.meta.title }: { page: Pick<Page, "slug" | "meta">; title?: string }) {
  const { description } = page.meta;
  const path = page.slug ? `/docs/${page.slug}` : "/docs";
  const image = `${site.url}/og${path}.png`;
  return (
    <Head>
      <title>{`${title} - ${site.name}`}</title>
      <meta name="description" content={description} />
      <meta property="og:type" content="article" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={title} />
      <link rel="alternate" type="text/markdown" href={`${path}.md`} />
    </Head>
  );
}
