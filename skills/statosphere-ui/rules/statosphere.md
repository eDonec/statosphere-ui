# StatoSphere, Not React

StatoSphere compiles JSX to HTML at build time, and ships a script only for a component that needs one. The look and the parts are those of shadcn/ui, so most examples carry over once these points are changed.

`npx statosphere guide` is the full documentation. Read it before you write a component, and `npx statosphere guide <code>` for an error.

## Contents

- Names
- State, not hooks
- Composition: render, not asChild
- A link that looks like a button
- Your own component as a trigger
- Classes that follow state
- Tabs, ToggleGroup, Slider and RadioGroup values
- Change handlers
- Dark mode and providers
- Porting a React item

---

## Names

| React | StatoSphere |
| --- | --- |
| `className` | `class` |
| `htmlFor` | `for` |
| `tabIndex`, `readOnly`, `maxLength` on a plain element | `tabindex`, `readonly`, `maxlength` |
| `style={{ fontSize: 12 }}` | `style={{ "font-size": "12px" }}` |
| `onChange` on a text field | `onInput` |
| `React.ReactNode` | `Children`, imported as a type from `statosphere` |
| `React.ComponentProps<"div">` | `Props<"div">`, from `lib/props` of the project |
| `lucide-react` | `@statosphere/ui/icons/lucide` |
| `next/link`, `<Link>` | `<a href="/about/">` |

---

## State, not hooks

**Incorrect:**

```tsx
import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState(0)
  const double = count * 2
  return <Button onClick={() => setCount(count + 1)}>{double}</Button>
}
```

**Correct:**

```tsx
import { Button } from "@/components/ui/button"

export function Counter() {
  let count = $state(0)
  const double = $derived(count * 2)
  return <Button onClick={() => (count += 1)}>{double}</Button>
}
```

- Runes such as `$state` are globals. Do not import them.
- Replace arrays and objects: `rows = [...rows, row]`. `rows.push(row)` is an error.
- `$effect` is for work beside the page, such as a timer. Never to set a state from another: that is `$derived`.
- There is no `"use client"`. A component without state, handler or effect ships no script.

---

## Composition: render, not asChild

A trigger renders a `<button>`. To give it the look of another component, pass that in `render`. The children stay on the trigger.

**Incorrect:**

```tsx
<DialogTrigger asChild>
  <Button variant="outline">Open</Button>
</DialogTrigger>
<DialogTrigger><Button variant="outline">Open</Button></DialogTrigger>
```

**Correct:**

```tsx
<DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
```

A plain element works the same way. Its classes, styles and handlers are joined with those of the part:

```tsx
<Badge render={<a href="/docs/" />}>Docs</Badge>
```

A function gets everything in `props` and puts it on its element itself: `render={(props) => <a href="/docs/" {...props} />}`.

A trigger that is given something else than a button needs `nativeButton={false}`. It then has the role, the tab stop and the keys of a button:

```tsx
<PopoverTrigger nativeButton={false} render={<div />}>Open</PopoverTrigger>
```

---

## A link that looks like a button

A link stays an `<a>`, so that it keeps the role of a link. A `Button` with `nativeButton={false}` and an `<a>` in `render` gets the role of a button.

**Incorrect:**

```tsx
<Button asChild><a href="/docs/">Docs</a></Button>
<Button render={<a href="/docs/" />} nativeButton={false}>Docs</Button>
<Button onClick={() => (location.href = "/docs/")}>Docs</Button>
```

**Correct:**

```tsx
import { buttonVariants } from "@/components/ui/button"

<a href="/docs/" class={buttonVariants({ variant: "outline" })}>Docs</a>
```

---

## Your own component as a trigger

A component that stands in a `render` spreads its props on its element. Use `Button` when you can: it does this already.

---

## Classes that follow state

`cn()` runs in the build. On a class that follows state it would send the class merger to every visitor.

**Incorrect:**

```tsx
<div class={cn("rounded-md border", busy && "opacity-50")}>
```

**Correct:**

```tsx
<div class={["rounded-md border", busy && "opacity-50"]}>
<Card data-busy={busy} class="data-busy:opacity-50">
```

An array works on a plain element. A component takes one fixed string and an attribute.

---

## Tabs, ToggleGroup, Slider and RadioGroup values

`ToggleGroup` always holds an array. `multiple` allows more than one.

```tsx
<ToggleGroup defaultValue={["daily"]} spacing={2}>
  <ToggleGroupItem value="daily">Daily</ToggleGroupItem>
  <ToggleGroupItem value="weekly">Weekly</ToggleGroupItem>
</ToggleGroup>

<ToggleGroup multiple defaultValue={["bold"]}>
  <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
  <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
</ToggleGroup>
```

There is no `type="single"`. `Slider` takes a number for one thumb and an array for several:

```tsx
<Slider defaultValue={50} max={100} step={1} />
<Slider defaultValue={[25, 75]} />
```

`RadioGroup` and `Tabs` take one value:

```tsx
<RadioGroup defaultValue="card">…</RadioGroup>
<Tabs defaultValue="account">…</Tabs>
```

---

## Change handlers

`onValueChange` and `onCheckedChange` give the new value first. A controlled component gets its state and changes it in the handler:

```tsx
export function Notify() {
  let on = $state(true)
  return (
    <Field orientation="horizontal">
      <FieldLabel for="notify">Notify me</FieldLabel>
      <Switch id="notify" checked={on} onCheckedChange={(next) => (on = next)} />
    </Field>
  )
}
```

Leave state away when nobody reads it: `<Switch name="notify" defaultChecked />` sends its value with the form and is smaller.

---

## Dark mode and providers

There is no `ThemeProvider`, and the app needs no `TooltipProvider` around it: that one only sets the delays of the tooltips in it. A theme is the class `dark` on `<html>`, set by a script in `<head>` that the template of `init` has. See [customization.md](../customization.md#dark-mode).

---

## Charts

`add chart` writes `components/ui/chart.tsx` and the folder `components/ui/charts`. The parts have the names and props of Recharts, for what the charts of shadcn/ui use. The 70 charts of the gallery are items too: `search @statosphere -q "area chart"`, then `add chart-area-interactive`.

**Incorrect:**

```tsx
import { Bar, BarChart } from "recharts"

<Bar dataKey={shown} fill={`var(--color-${shown})`} />
```

**Correct:**

```tsx
import { Bar, BarChart } from "@/components/ui/charts"

const rows = $derived(data.map((row) => ({ date: row.date, views: row[shown] })))

<ChartContainer config={config} style={{ "--color-views": `var(--color-${shown})` }}>
  <BarChart data={rows}>
    <Bar dataKey="views" fill="var(--color-views)" />
  </BarChart>
</ChartContainer>
```

- A `dataKey` is fixed when the site is built. When the visitor chooses the series, change the data.
- The `formatter` of `ChartTooltipContent` gets one object: `formatter={({ value, name }) => <b>{name}: {value}</b>}`.
- A gradient goes into `<Defs>`, not `<defs>`, and takes its `id` from `$id()`, so that two charts on a page do not share it.
- Format dates with `timeZone: "UTC"`. The build writes the labels of the axis.
- Give the chart an `aria-label` that says what it shows. `accessibilityLayer` changes nothing: the arrow keys always work on a chart with a tooltip.

---

## Porting a React item

1. Change the names in the table above.
2. Turn hooks into runes. `npx statosphere guide react` has the pairs.
3. `asChild` becomes `render`. A link that looks like a button becomes an `<a>` with `buttonVariants()`.
4. Replace React libraries. `next-themes`, `react-hook-form`, `cmdk`, `vaul`, `recharts` and `embla-carousel-react` do not run here. See `npx @statosphere/ui-cli@latest docs <component>` for what stands in their place. The charts of `recharts` come from `@/components/ui/charts`, see [Charts](#charts).
5. Give a live component one root element, one `return`, and a name at the top level of its module.
6. Run `npx statosphere check` and fix what it reports. Each error names the form to use.
