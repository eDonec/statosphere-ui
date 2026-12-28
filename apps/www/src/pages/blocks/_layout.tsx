import type { LayoutProps } from "statosphere";
import { BlocksNav } from "../../blocks-page/nav";
import { Hero } from "../../shell/page-header";
import { texts } from "../../shell/texts";
import "../../../docs-engine/palette.css";
import "../../../docs-engine/docs.css";

export default function BlocksLayout({ children, url }: LayoutProps) {
  return (
    <>
      <Hero {...texts.blocks} first={{ href: "#blocks", label: "Browse Blocks" }} second={{ href: "/docs/components/", label: "View Components" }} />
      <BlocksNav path={url.pathname} />
      <div class="style-vega container-wrapper flex-1 section-soft md:py-12">
        <div class="container">{children}</div>
      </div>
    </>
  );
}
