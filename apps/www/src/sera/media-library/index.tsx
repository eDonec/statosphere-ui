
import { Separator } from "@statosphere/ui/separator"

import { AssetDetails } from "./asset-details"
import { AssetGrid } from "./asset-grid"
import { PreviewHeader } from "./preview-header"
import { ASSETS } from "./data"

export function MediaLibrary() {
  let selectedId = $state(ASSETS[0]!.id)

  return (
    <div class="sera-board sera-taupe @container/preview w-full flex-1 bg-muted pt-4 font-sans ring-1 ring-foreground/5 [--gap:--spacing(4)] sm:pt-0 md:[--gap:--spacing(6)] xl:[--gap:--spacing(8)] 2xl:py-8 **:[.container]:px-(--gap)">
      <PreviewHeader />
      <Separator class="hidden sm:block" />
      <div class="container grid grid-cols-1 items-start gap-(--gap) py-(--gap) xl:grid-cols-[minmax(0,1fr)_320px]">
        <AssetGrid selectedId={selectedId} onSelect={(id) => (selectedId = id)} />
        {ASSETS.map((asset) => (
          <div hidden={asset.id !== selectedId}>
            <AssetDetails asset={asset} />
          </div>
        ))}
      </div>
    </div>
  )
}
