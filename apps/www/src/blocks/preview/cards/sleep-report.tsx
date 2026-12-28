import { Badge } from "@statosphere/ui/badge"
import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"

export function SleepReport() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sleep Report</CardTitle>
        <CardDescription>Last night · 7h 24m</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-3">
        <div data-later="chart" class="aspect-video h-32 w-full" />
        <div class="grid grid-cols-4 gap-2">
          {[
            { label: "Deep", value: "2h 10m" },
            { label: "Light", value: "3h 48m" },
            { label: "REM", value: "1h 26m" },
            { label: "Score", value: "84" },
          ].map((s) => (
            <div class="text-center">
              <div class="text-sm font-medium tabular-nums">{s.value}</div>
              <div class="text-xs text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Badge variant="outline">Good</Badge>
        <Button variant="outline" size="sm" class="ml-auto">
          Details
        </Button>
      </CardFooter>
    </Card>
  )
}
