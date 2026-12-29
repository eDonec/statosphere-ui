import { ArrowLeftIcon, ExternalLinkIcon } from "@statosphere/ui/icons/lucide"

import { Badge } from "@statosphere/ui/badge"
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
                  Back to articles
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 class="line-clamp-1 font-heading text-3xl tracking-wide uppercase md:text-3xl lg:text-4xl">
            EDIT ARTICLE
          </h1>
        </div>
        <ButtonGroup class="gap-2 md:gap-4">
          <Badge title="2 minutes ago">Autosaved</Badge>
          <ButtonGroup class="gap-2 md:gap-4">
            <Button variant="link">
              Preview
              <ExternalLinkIcon data-icon="inline-end" />
            </Button>
            <Button>Submit Draft</Button>
          </ButtonGroup>
        </ButtonGroup>
      </div>
    </header>
  )
}
