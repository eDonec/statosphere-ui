import { colorPalettes } from "@statosphere/ui/themes/colors";
import colors from "../../behaviours/colors.client";
import { Marks, Palette } from "../../colors/palette";
import { Meta } from "../../shell/meta";
import { Hero } from "../../shell/page-header";
import { texts } from "../../shell/texts";
import { Nova } from "../../styles/nova";

export default function Colors() {
  return (
    <>
      <Meta {...texts.colors} picture="colors" />
      <Nova />
      <Hero {...texts.colors} first={{ href: "#colors", label: "Browse Colors" }} second={{ href: "/docs/theming/", label: "Documentation" }} />
      <div class="style-nova container-wrapper">
        <div class="container py-6">
          <section id="colors" use={colors} class="grid scroll-mt-20 gap-8 lg:gap-16 xl:gap-20">
            <Marks />
            {colorPalettes.map((palette) => (
              <Palette palette={palette} />
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
