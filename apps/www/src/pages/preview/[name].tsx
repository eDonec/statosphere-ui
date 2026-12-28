import type { PageProps } from "statosphere";
import Preview from "../../blocks/preview";
import Preview02 from "../../blocks/preview-02";
import Preview03 from "../../blocks/preview-03";
import { Meta } from "../../shell/meta";

const previews = { preview: Preview, "preview-02": Preview02, "preview-03": Preview03 };

export const paths = () => (Object.keys(previews) as (keyof typeof previews)[]).map((name) => ({ params: { name }, props: { name } }));

export default function PreviewPage({ props }: PageProps<typeof paths>) {
  const Shown = previews[props.name];
  return (
    <div class="style-rhea">
      <Meta title="Preview" description="Cards made of the components, to see a design at work." picture="site" />
      <Shown />
    </div>
  );
}
