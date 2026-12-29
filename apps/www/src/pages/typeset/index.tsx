import { Meta } from "../../shell/meta";
import { Customizer } from "../../typeset/customizer";
import { Designer } from "../../typeset/designer";
import { GetCode, Panel } from "../../typeset/docs";
import { Preview } from "../../typeset/preview";
import { Nova } from "../../styles/nova";
import "../../create/fonts.css";

export default () => (
  <div class="style-nova relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden section-soft [--customizer-width:--spacing(48)] [--gap:--spacing(4)] md:[--gap:--spacing(6)] 2xl:[--customizer-width:--spacing(56)]">
    <Meta title="Typeset" description="Typography for markdown you don't control." picture="site" />
    <Nova />
    <Designer class="flex min-h-0 flex-1 flex-col items-start gap-(--gap) p-(--gap) pt-[calc(var(--gap)*0.25)] md:flex-row-reverse">
      <Panel />
      <Preview />
      <Customizer />
    </Designer>
    <GetCode />
  </div>
);
