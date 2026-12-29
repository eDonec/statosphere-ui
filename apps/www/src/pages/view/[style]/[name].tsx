import type { PageProps } from "statosphere";
import { blocks } from "../../../blocks";
import { block, viewStyle } from "../../../blocks-page/data";
import { Meta } from "../../../shell/meta";
import { Vega } from "../../../styles/vega";

export const paths = () => Promise.all(Object.keys(blocks).map(async (name) => ({ params: { style: viewStyle, name }, props: { name, description: (await block(name)).description } })));

export default function View({ props, params }: PageProps<typeof paths>) {
  const Shown = blocks[props.name];
  if (!Shown) throw new Error(`There is no block ${props.name}`);
  return (
    <div class={`style-${params.style} bg-background`}>
      <Meta title={props.name} description={props.description} picture="blocks" />
      <Vega />
      <Shown />
    </div>
  );
}
