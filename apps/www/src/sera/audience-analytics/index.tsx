import { Separator } from "@statosphere/ui/separator"

import { Demographics } from "./demographics"
import { MetricsGrid } from "./metrics-grid"
import { PreviewHeader } from "./preview-header"
import { TopEditorial } from "./top-editorial"
import { TrafficOverview } from "./traffic-overview"

export function AudienceAnalytics() {
  return (
    <div class="sera-board sera-taupe @container/preview w-full flex-1 bg-muted pt-4 font-sans ring-1 ring-foreground/5 [--gap:--spacing(4)] sm:pt-0 md:[--gap:--spacing(6)] xl:[--gap:--spacing(8)] 2xl:py-8 **:[.container]:px-(--gap)">
      <PreviewHeader />
      <Separator class="hidden sm:block" />
      <div class="container grid grid-cols-12 gap-(--gap) py-(--gap)">
        <MetricsGrid />
        <TrafficOverview class="col-span-full md:col-span-6 lg:col-span-8" />
        <Demographics class="col-span-full md:col-span-6 lg:col-span-4" />
        <TopEditorial class="col-span-full" />
      </div>
    </div>
  )
}
