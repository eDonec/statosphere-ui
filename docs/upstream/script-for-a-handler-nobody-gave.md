# A component whose handler only calls a handler prop ships its script when nobody gives that prop

Severity: high for size, nothing breaks. `statosphere` 0.4.0.

## Smallest code

```tsx src/components/box.tsx
export function Box({ onPick }: { onPick?: (on: boolean) => void }) {
  return <input type="checkbox" onChange={(event) => onPick?.(event.currentTarget.checked)} />;
}
```

```tsx
<Box />
```

## Expected

No script. `onPick` is not given on this page, so the listener can do nothing: `onPick?.(…)` is all it holds. `<input onChange={onPick} />` with no `onPick` needs none either.

It is enough to see this for a handler whose every statement is an optional call of a handler prop, with arguments free of side effects. The build knows which props each place on the page gives.

## What happened

The page gets the module and an inline script that starts it:

```js
function t(e){e.addEventListener("change",n=>{e.$given?.onPick?.(n.currentTarget.checked)})}
```

## Blocks

Checkbox, Switch and the items of RadioGroup and ToggleGroup are native controls that work without script. Each has a handler such as `onCheckedChange(checked, event)`, so each page with one ships a script, also when the form reads the value and no handler is given. A page of plain forms could have none.
