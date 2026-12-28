import { DashboardHeader } from "../../examples-pages/dashboard/header";
import { SectionCards } from "../../examples-pages/dashboard/section-cards";
import { Visitors } from "../../examples-pages/dashboard/visitors";
import { Meta } from "../../shell/meta";

export default function Dashboard() {
  return (
    <>
      <Meta title="Dashboard" description="A dashboard built using the components." picture="examples" />
      <div class="style-vega flex w-full flex-1 flex-col" style={{ "--header-height": "calc(var(--spacing) * 12 + 1px)" }}>
        <DashboardHeader />
        <div class="@container/main flex flex-1 flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />
          <div class="px-4 lg:px-6">
            <Visitors />
          </div>
        </div>
      </div>
    </>
  );
}
