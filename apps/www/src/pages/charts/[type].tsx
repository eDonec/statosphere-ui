import type { PageProps } from "statosphere";
import { charts } from "../../charts-page/charts";
import { ChartDisplay } from "../../charts-page/display";
import { kinds } from "../../charts-page/kinds";
import { Meta } from "../../shell/meta";
import { texts } from "../../shell/texts";
import { Vega } from "../../styles/vega";

const places = 12;

export const paths = () => kinds.map(({ type, title }) => ({ params: { type }, props: { type, title } }));

export default function Charts({ props: { type, title } }: PageProps<typeof paths>) {
  return (
    <>
      <Meta title={title} description={texts.charts.description} picture="charts" />
      <Vega />
      <h2 class="sr-only">{title}</h2>
      <div class="grid flex-1 items-stretch gap-10 md:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:gap-10">
        {charts[type].map((chart) => (
          <ChartDisplay type={type} {...chart} />
        ))}
        {Array.from({ length: Math.max(0, places - charts[type].length) }, () => (
          <div aria-hidden="true" class="hidden aspect-square w-full rounded-lg border border-dashed xl:block" />
        ))}
      </div>
    </>
  );
}
