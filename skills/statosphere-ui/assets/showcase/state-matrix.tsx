import type { Children } from "statosphere"

import { cn } from "@/lib/utils"

const defaultStates = [
  "default",
  "hover",
  "focus",
  "active",
  "disabled",
] as const

export function StateMatrix<Row extends string>({
  rows,
  states = defaultStates,
  render,
  class: look,
}: {
  rows: readonly Row[]
  states?: readonly string[]
  render: (row: Row, state: string) => Children
  class?: string
}) {
  return (
    <div class={cn("w-full overflow-x-auto", look)}>
      <table class="w-full border-separate border-spacing-x-2 border-spacing-y-3">
        <thead>
          <tr>
            <td />
            {states.map((state) => (
              <th
                scope="col"
                class="text-left font-mono text-xs font-normal text-muted-foreground"
              >
                {state}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr>
              <th
                scope="row"
                class="pr-4 text-left font-mono text-xs font-normal text-muted-foreground"
              >
                {row}
              </th>
              {states.map((state) => (
                <td>{render(row, state)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function previewState(state: string): {
  disabled?: boolean
  "data-preview"?: string
} {
  if (state === "disabled") {
    return { disabled: true }
  }

  if (["hover", "focus", "active"].includes(state)) {
    return { "data-preview": state }
  }

  return {}
}
