import { Badge } from "@statosphere/ui/badge"
import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@statosphere/ui/card"

export function CardOverview() {
  return (
    <div class="grid grid-cols-2 gap-3">
      <Card>
        <CardContent>
          <CardDescription>Card Balance</CardDescription>
          <CardTitle class="text-2xl tabular-nums">US$12.94</CardTitle>
          <CardDescription class="tabular-nums">
            US$11,337.06 Available
          </CardDescription>
        </CardContent>
      </Card>
      <Card class="flex flex-col justify-between">
        <CardContent class="flex flex-1 flex-col justify-between">
          <div class="flex flex-col gap-1">
            <CardDescription>Payment Due</CardDescription>
            <CardTitle class="text-2xl">1 Apr</CardTitle>
          </div>
          <Button variant="outline" size="sm" class="mt-3 w-full">
            Pay Early
          </Button>
        </CardContent>
      </Card>
      <Card class="col-span-2">
        <CardContent class="flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <CardDescription>Yearly Activity</CardDescription>
            <Badge variant="secondary">+US$0.25 Daily Cash</Badge>
          </div>
          <div data-later="chart" class="aspect-video h-20 w-full" />
        </CardContent>
      </Card>
    </div>
  )
}
