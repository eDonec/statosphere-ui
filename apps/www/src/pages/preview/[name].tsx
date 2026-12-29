import { IconLibrary } from "@statosphere/ui/lib/icon-library";
import type { PageProps } from "statosphere";
import { items } from "../../create/items";
import { Meta } from "../../shell/meta";
import { All } from "../../styles/all";

export const paths = () => Object.keys(items).map((name) => ({ params: { name }, props: { name } }));

export default function PreviewPage({ props: { name } }: PageProps<typeof paths>) {
  const { title, Shown } = items[name]!;
  return (
    <IconLibrary.Provider value="every">
      <Meta title={title} description="Cards made of the components, to see a design at work." picture="site" />
      <All />
      <Shown />
    </IconLibrary.Provider>
  );
}
