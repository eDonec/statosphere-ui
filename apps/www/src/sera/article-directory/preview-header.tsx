import { ArrowLeftIcon, PlusIcon } from "@statosphere/ui/icons/lucide"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@statosphere/ui/breadcrumb"
import { Button } from "@statosphere/ui/button"
import { ButtonGroup } from "@statosphere/ui/button-group"

export function PreviewHeader() {
  return (
    <header>
      <div class="container flex flex-col items-center justify-center gap-(--gap) py-(--gap) sm:flex-row sm:justify-between">
        <div class="flex flex-col gap-2 text-center sm:text-left">
          <Breadcrumb>
            <BreadcrumbList class="justify-center md:justify-start">
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="#"
                  class="inline-flex items-center gap-1.5"
                >
                  <ArrowLeftIcon class="size-3" />
                  Editorial Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 class="line-clamp-1 font-heading text-3xl tracking-wide uppercase md:text-3xl lg:text-4xl">
            Article Directory
          </h1>
        </div>
        <div>
          <ButtonGroup class="gap-2 sm:ml-auto md:gap-4">
            <Button>
              <PlusIcon data-icon="inline-start" />
              New Article
            </Button>
          </ButtonGroup>
        </div>
      </div>
    </header>
  )
}
