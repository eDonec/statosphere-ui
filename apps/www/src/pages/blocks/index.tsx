import { buttonVariants } from "@statosphere/ui/button";
import { blocks } from "../../blocks";
import { block } from "../../blocks-page/data";
import { BlockViewer } from "../../blocks-page/viewer";
import { Meta } from "../../shell/meta";
import { texts } from "../../shell/texts";
import { Vega } from "../../styles/vega";

const featured = ["dashboard-01", "sidebar-07", "sidebar-03", "login-03", "login-04"];

export default async function Blocks() {
  const shown = await Promise.all(featured.filter((name) => name in blocks).map(block));
  return (
    <div class="flex flex-col gap-12 md:gap-24">
      <Meta {...texts.blocks} picture="blocks" />
      <Vega />
      {shown.map((entry) => (
        <BlockViewer {...entry} />
      ))}
      <div class="container-wrapper">
        <div class="container flex justify-center py-6">
          <a href="/blocks/sidebar/" data-slot="button" class={buttonVariants({ variant: "outline" })}>
            Browse more blocks
          </a>
        </div>
      </div>
    </div>
  );
}
