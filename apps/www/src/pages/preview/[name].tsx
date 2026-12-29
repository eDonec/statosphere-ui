import { IconLibrary } from "@statosphere/ui/lib/icon-library";
import { MenuColor } from "@statosphere/ui/lib/menu";
import type { PageProps } from "statosphere";
import { items } from "../../create/items";
import { Meta } from "../../shell/meta";

export const paths = () => Object.keys(items).map((name) => ({ params: { name }, props: { name } }));

export default function PreviewPage({ props: { name } }: PageProps<typeof paths>) {
  const { title, Shown } = items[name]!;
  return (
    <IconLibrary.Provider value="every">
      <MenuColor.Provider value="inverted-translucent">
        <Meta title={title} description="Cards made of the components, to see a design at work." picture="site" />
        <Shown />
      </MenuColor.Provider>
    </IconLibrary.Provider>
  );
}
