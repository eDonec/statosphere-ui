# A component taken apart in a list's parameters is lost behind a condition

Open in 0.12.0, closed in the local build 612ddb422. Delete this report with the version that brings it.

Severity: medium. The build stops, and its message is about the render and not the code. StatoSphere 0.12.0.

## Smallest code

```tsx
const Star = () => <svg><title>star</title></svg>;

function List({ rows }: { rows: { key: string; Icon?: () => JSX.Element }[] }) {
  let count = $state(0);
  return (
    <ul onClick={() => count++}>
      {rows.map(({ key, Icon }) => <li>{Icon ? <Icon /> : <b>{key}</b>}<i>{`${key}${count}`}</i></li>)}
    </ul>
  );
}

export default () => <main><List rows={[{ key: "a", Icon: Star }, { key: "b" }]} /></main>;
```

## Expected

The same as `rows.map((row) => <li>{row.Icon ? <row.Icon /> : …}…</li>)`, which works.

## What happened

The build ends with "Icon is not defined" and a stack inside `render/html.js`. A new name in the pattern, `Icon: Mark`, fails in the same way.

## What it blocks

Nothing: the tooltip of the charts writes `one.Icon`. The name has to be written in full wherever a list holds components.
