import type { PageProps } from "statosphere";
import { pages } from "docs:content";
import { PageHead } from "../../../docs-engine/components/meta";
import { Article } from "../../../docs-engine/components/page";
import { Nova } from "../../styles/nova";

export default function Introduction({ url }: PageProps) {
  const page = pages.find(({ slug }) => slug === "");
  if (!page) throw new Error("There is no introduction");
  return (
    <>
      <PageHead page={page} />
      <Nova />
      <Article page={page} address={url.href} />
    </>
  );
}
