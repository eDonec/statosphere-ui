import type { PageProps } from "statosphere";
import { categories, inCategory } from "../../blocks-page/data";
import { BlockViewer } from "../../blocks-page/viewer";
import { Meta } from "../../shell/meta";
import { texts } from "../../shell/texts";
import { Vega } from "../../styles/vega";

export const paths = () => categories.map(({ name, slug }) => ({ params: { category: slug }, props: { name, slug } }));

export default async function Category({ props }: PageProps<typeof paths>) {
  const { name, slug } = props;
  const shown = await inCategory(slug);
  return (
    <div class="flex flex-col gap-12 md:gap-24">
      <Meta title={`${name} Blocks`} description={texts.blocks.description} picture="blocks" />
      <Vega />
      {shown.map((entry) => (
        <BlockViewer {...entry} />
      ))}
    </div>
  );
}
