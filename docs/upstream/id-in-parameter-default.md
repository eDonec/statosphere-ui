# `$id()` as the default of a parameter passes the check and fails the build

Severity: low. Blocks nothing: the component writes `const own = $id();` in its body.

## Code

```tsx
export function Box({ id = $id() }: { id?: string }) {
  return <div id={id} />;
}
```

`<Box />` on any page.

## Expected

Either it works, or `stato check` names the line and the fix, as it does for `$use` in an expression (SS1900).

## Happened

StatoSphere 0.4.0: `stato check` accepts it. `stato build` stops with an error of the generated code:

```
Rendering the page … failed: Cannot access '$ctx' before initialization
```
