import { AppSidebar } from "./components/app-sidebar"
import { ChartAreaInteractive } from "./components/chart-area-interactive"
import { DataTable } from "./components/data-table"
import { SectionCards } from "./components/section-cards"
import { SiteHeader } from "./components/site-header"
import { sections } from "./lib/sections"
import { SidebarInset, SidebarProvider } from "@statosphere/ui/sidebar"

export default function Page() {
  return (
    <SidebarProvider
      style={{
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        }}
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div class="flex flex-1 flex-col">
          <div class="@container/main flex flex-1 flex-col gap-2">
            <div class="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <SectionCards />
              <div class="px-4 lg:px-6">
                <ChartAreaInteractive />
              </div>
              <DataTable data={sections} />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
