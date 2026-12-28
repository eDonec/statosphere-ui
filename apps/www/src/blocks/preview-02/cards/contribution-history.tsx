import { Button } from "@statosphere/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card"
import {
  Item,
  ItemContent,
  ItemDescription,
} from "@statosphere/ui/item"

export function ContributionHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contribution History</CardTitle>
        <CardDescription>Last 6 months of activity</CardDescription>
      </CardHeader>
      <CardContent>
        <div data-later="chart" class="aspect-video h-[200px] w-full" />
      </CardContent>
      <CardContent>
        <div class="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
          <Item variant="muted" class="flex-col items-stretch">
            <ItemContent class="gap-1">
              <ItemDescription class="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Upcoming
              </ItemDescription>
              <span class="cn-font-heading text-lg font-semibold">
                May 25, 2024
              </span>
              <span class="text-sm text-muted-foreground">
                $1,000 scheduled
              </span>
            </ItemContent>
          </Item>
          <Item variant="muted" class="flex-col items-stretch">
            <ItemContent class="gap-1">
              <ItemDescription class="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                Auto-Save Plan
              </ItemDescription>
              <span class="cn-font-heading text-lg font-semibold">
                Accelerated
              </span>
              <span class="text-sm text-muted-foreground">
                Recurring weekly
              </span>
            </ItemContent>
          </Item>
        </div>
      </CardContent>
      <CardFooter>
        <Button class="w-full">View Full Report</Button>
      </CardFooter>
    </Card>
  )
}
