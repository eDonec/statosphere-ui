import { Customizer } from "../../create/customizer";
import { Designer } from "../../create/designer";
import { GetCode } from "../../create/get-code";
import { Navigate } from "../../create/navigate";
import { OpenPreset } from "../../create/open-preset";
import { Preview } from "../../create/preview";
import { Reset } from "../../create/reset";
import { Welcome } from "../../create/welcome";
import { Meta } from "../../shell/meta";
import { Nova } from "../../styles/nova";
import "../../create/fonts.css";

export default () => (
  <div class="style-nova relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden section-soft [--customizer-width:--spacing(48)] [--gap:--spacing(4)] md:[--gap:--spacing(6)] 2xl:[--customizer-width:--spacing(56)]">
    <Meta title="New Project" description="Customize everything. Pick your style, icons, base color, theme, fonts and create your own version of the components." picture="site" />
    <Nova />
    <Designer class="flex min-h-0 flex-1 flex-col gap-(--gap) p-(--gap) pt-[calc(var(--gap)*0.25)] md:flex-row-reverse">
      <Preview />
      <Customizer />
    </Designer>
    <GetCode />
    <Navigate />
    <OpenPreset />
    <Reset />
    <Welcome />
  </div>
);
