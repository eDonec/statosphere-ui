import type { LayoutProps } from "statosphere";
import { ChartsNav } from "../../charts-page/nav";
import { Hero } from "../../shell/page-header";
import { texts } from "../../shell/texts";

export default function ChartsLayout({ children, url }: LayoutProps) {
  return (
    <>
      <Hero {...texts.charts} first={{ href: "#charts", label: "Browse Charts" }} second={{ href: "/docs/components/chart/", label: "Documentation" }} />
      <ChartsNav path={url.pathname} />
      <div class="style-vega container-wrapper flex-1">
        <div class="container pb-6">
          <section class="theme-container">{children}</section>
        </div>
      </div>
    </>
  );
}
