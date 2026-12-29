import { cn } from "@/lib/utils"

function toRgb(color: string, backdrop = "#fff"): number[] {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) {
    return []
  }
  context.fillStyle = backdrop
  context.fillRect(0, 0, 1, 1)
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
}

function toHex(rgb: number[]): string {
  return `#${rgb.map((value) => value.toString(16).padStart(2, "0")).join("")}`
}

function luminance(rgb: number[]): number {
  const [r = 0, g = 0, b = 0] = rgb.map((value) => {
    const channel = value / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: number[], b: number[]): number {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x
  )
  return (light + 0.05) / (dark + 0.05)
}

function levelOf(ratio: number): string {
  if (ratio >= 7) return "AAA"
  if (ratio >= 4.5) return "AA"
  if (ratio >= 3) return "AA Large"
  return "Fail"
}

export function ColorPair({
  name,
  background,
  foreground,
  class: look,
}: {
  name: string
  background: string
  foreground: string
  class?: string
}) {
  let ratio = $state(0)
  let hex = $state("")
  const surface = $ref<HTMLDivElement>()
  const result = $derived(`${ratio.toFixed(2)} ${levelOf(ratio)}`)

  $effect(() => {
    const measure = () => {
      const style = getComputedStyle(surface)
      const page = getComputedStyle(document.body).backgroundColor
      const back = toRgb(style.backgroundColor, page)
      if (back.length === 0) return
      ratio = contrast(back, toRgb(style.color, toHex(back)))
      hex = toHex(back)
    }
    measure()
    const observer = new MutationObserver(measure)
    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  })

  return (
    <div class={cn("flex flex-col overflow-hidden rounded-xl border", look)}>
      <div
        ref={surface}
        style={{
          "background-color": `var(--${background})`,
          color: `var(--${foreground})`,
        }}
        class="flex h-24 items-end justify-between p-4"
      >
        <span class="text-2xl font-medium">Aa</span>
        {hex && (
          <span class="rounded-full border border-current/20 px-2 py-0.5 font-mono text-xs">
            {result}
          </span>
        )}
      </div>
      <div class="flex flex-col gap-0.5 bg-background p-3">
        <span class="text-sm font-medium">{name}</span>
        <span class="font-mono text-xs text-muted-foreground">
          --{background} / --{foreground}
        </span>
        {hex && (
          <span class="font-mono text-xs text-muted-foreground">{hex}</span>
        )}
      </div>
    </div>
  )
}
