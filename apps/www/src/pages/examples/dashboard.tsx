import { SidebarInset, SidebarProvider } from "@statosphere/ui/sidebar";
import { DashboardHeader } from "../../examples-pages/dashboard/header";
import { SectionCards } from "../../examples-pages/dashboard/section-cards";
import { DashboardSidebar } from "../../examples-pages/dashboard/sidebar";
import { SectionsTable } from "../../examples-pages/dashboard/table";
import { Visitors } from "../../examples-pages/dashboard/visitors";
import { Picture } from "../../examples-pages/picture";
import { Meta } from "../../shell/meta";

export default function Dashboard() {
  return (
    <>
      <Meta title="Dashboard" description="A dashboard built using the components." picture="examples" />
      <Picture name="dashboard" label="Dashboard" height={843} />
      <div class="style-vega contents">
        <SidebarProvider
          remember={false}
          class="hidden md:flex"
          style={{ "--sidebar-width": "calc(var(--spacing) * 64)", "--header-height": "calc(var(--spacing) * 12 + 1px)" }}
        >
          <DashboardSidebar />
          <SidebarInset>
            <DashboardHeader />
            <div class="flex flex-1 flex-col">
              <div class="@container/main flex flex-1 flex-col gap-2">
                <div class="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                  <SectionCards />
                  <div class="px-4 lg:px-6">
                    <Visitors />
                  </div>
                  <SectionsTable />
                </div>
              </div>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </>
  );
}
