import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import bars from "../../../behaviours/bars.client"

export function BarVisualizerCard() {
  let doing = $state<"connecting" | "listening" | "speaking">("speaking")

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audio Frequency Visualizer</CardTitle>
        <CardDescription>
          Real-time frequency band visualization with animated state transitions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          data-doing={doing}
          class="group/bars relative flex h-40 w-full max-w-full items-end justify-center gap-1.5 overflow-hidden rounded-lg bg-muted p-4"
          use={bars}
          load="visible"
        >
          {Array.from({ length: 20 }, () => (
            <div
              data-highlighted="false"
              class="h-1/4 max-w-[12px] min-w-[8px] flex-1 rounded-full bg-border transition-all duration-150 group-data-[doing=speaking]/bars:bg-chart-3 data-[highlighted=true]:bg-chart-3"
            />
          ))}
        </div>
      </CardContent>
      <CardFooter class="gap-2">
        <Button
          size="sm"
          variant={doing === "connecting" ? "default" : "outline"}
          onClick={() => (doing = "connecting")}
        >
          Connecting
        </Button>
        <Button
          size="sm"
          variant={doing === "listening" ? "default" : "outline"}
          onClick={() => (doing = "listening")}
        >
          Listening
        </Button>
        <Button
          size="sm"
          variant={doing === "speaking" ? "default" : "outline"}
          onClick={() => (doing = "speaking")}
        >
          Speaking
        </Button>
      </CardFooter>
    </Card>
  )
}
