import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@statosphere/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";

export const Visitors = () => (
  <Card class="@container/card">
    <CardHeader>
      <CardTitle>Total Visitors</CardTitle>
      <CardDescription>
        <span class="hidden @[540px]/card:block">Total for the last 3 months</span>
        <span class="@[540px]/card:hidden">Last 3 months</span>
      </CardDescription>
      <CardAction>
        <ToggleGroup defaultValue={["7d"]} spacing={0} variant="outline" class="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex">
          <ToggleGroupItem value="90d">Last 3 months</ToggleGroupItem>
          <ToggleGroupItem value="30d">Last 30 days</ToggleGroupItem>
          <ToggleGroupItem value="7d">Last 7 days</ToggleGroupItem>
        </ToggleGroup>
      </CardAction>
    </CardHeader>
    <CardContent class="px-2 pt-4 sm:px-6 sm:pt-6">
      <div data-later="chart" class="aspect-auto h-[250px] w-full" />
    </CardContent>
  </Card>
);
