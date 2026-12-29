import { SearchForm } from "./search-form"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@statosphere/ui/breadcrumb"
import { Button } from "@statosphere/ui/button"
import { Separator } from "@statosphere/ui/separator"
import { Icon } from "@statosphere/ui/icons"

export function SiteHeader() {
  return (
    <header class="sticky top-0 z-50 flex w-full items-center border-b bg-background">
      <div class="flex h-(--header-height) w-full items-center gap-2 px-4">
        <Button
          class="h-8 w-8"
          variant="ghost"
          size="icon"
          data-sidebar="trigger"
          aria-label="Toggle Sidebar"
        >
          <Icon
            lucide="PanelLeftIcon"
            tabler="IconLayoutSidebar"
            hugeicons="SidebarLeftIcon"
            phosphor="SidebarIcon"
            remixicon="RiLayoutLeftLine"
          />
        </Button>
        <Separator
          orientation="vertical"
          class="me-2 data-vertical:h-4 data-vertical:self-auto"
        />
        <Breadcrumb class="hidden sm:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Build Your Application</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Data Fetching</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <SearchForm class="w-full sm:ms-auto sm:w-auto" />
      </div>
    </header>
  )
}
