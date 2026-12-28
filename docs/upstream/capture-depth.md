# Captures stop at the third level

Severity: medium. `statosphere` 0.4.0. A limit.

## Smallest code

```tsx
export function Days({ modifiers }: { modifiers: Record<string, { dayOfWeek: number[] }[]> }) {
  let day = $state(0);
  return <button type="button" onClick={() => (day += 1)}>{modifiers.booked?.some(({ dayOfWeek }) => dayOfWeek.includes(day)) ? "booked" : "free"}</button>;
}
```

## Expected

It compiles. JSON has no such limit.

## What happened

`SS1131`: an object of arrays of objects of arrays is one level too deep.

## Blocks

`modifiers` of `Calendar` that follow state: day-picker's `CustomSingle`, `CustomMultiple` and `CustomWeek`. Fixed modifiers work, because the calendar flattens them in the build.
