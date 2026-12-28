import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import waveform from "../../../behaviours/waveform.client"

const labels = {
  idle: "Audio waveform idle",
  listening: "Live audio waveform",
  processing: "Processing audio",
}

export function LiveWaveformCard() {
  let doing = $state<keyof typeof labels>("processing")
  let mode = $state<"static" | "scrolling">("static")

  return (
    <Card>
      <CardHeader>
        <CardTitle>Live Audio Waveform</CardTitle>
        <CardDescription>
          Real-time microphone input visualization with audio reactivity
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="relative h-20 w-full" role="img" aria-label={labels[doing]}>
          <div
            hidden={doing !== "idle"}
            class="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dotted border-muted-foreground/20"
          />
          <canvas
            class="block size-full"
            data-doing={doing}
            data-mode={mode}
            aria-hidden="true"
            use={waveform}
            load="visible"
          />
        </div>
      </CardContent>
      <CardFooter class="gap-2">
        <Button
          size="sm"
          variant={doing === "listening" ? "default" : "outline"}
          onClick={() => (doing = doing === "listening" ? "idle" : "listening")}
        >
          {doing === "listening" ? "Stop" : "Start"} Listening
        </Button>
        <Button
          size="sm"
          variant={doing === "processing" ? "default" : "outline"}
          onClick={() =>
            (doing = doing === "processing" ? "idle" : "processing")
          }
        >
          {doing === "processing" ? "Stop" : "Start"} Processing
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => (mode = mode === "static" ? "scrolling" : "static")}
        >
          {mode === "static" ? "Static" : "Scrolling"}
        </Button>
      </CardFooter>
    </Card>
  )
}
