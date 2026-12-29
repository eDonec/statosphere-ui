import { ArrowLeftIcon, SlidersHorizontalIcon, UploadIcon } from "@statosphere/ui/icons/lucide"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
} from "@statosphere/ui/breadcrumb"
import { Button } from "@statosphere/ui/button"
import { ButtonGroup } from "@statosphere/ui/button-group"

export function PreviewHeader() {
  return (
    <header>
      <div class="container flex flex-col items-center justify-center gap-(--gap) py-(--gap) sm:flex-row sm:justify-between">
        <div class="flex flex-col gap-2 text-center sm:text-left">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#" class="flex items-center gap-1.5">
                  <ArrowLeftIcon class="size-3.5" />
                  Asset management
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 class="line-clamp-1 font-heading text-3xl tracking-wide uppercase md:text-3xl lg:text-4xl">
            Media Library
          </h1>
        </div>
        <ButtonGroup class="gap-2 sm:ml-auto md:gap-4">
          <Button
            variant="outline"
            class="bg-background hover:bg-background/80"
          >
            <SlidersHorizontalIcon data-icon="inline-start" />
            Filters
          </Button>
          <Button>
            <UploadIcon data-icon="inline-start" />
            Upload Assets
          </Button>
        </ButtonGroup>
      </div>
    </header>
  )
}
