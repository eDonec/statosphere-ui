# A live prop handed on by `{...props}` makes a whole context follow state

Severity: medium. `statosphere` 0.9.0 (`release/0.9.0`). The build refuses a page that wraps a dialog, and blames lines that do not read the prop. `ModalRoot` goes around it for now, with a first value kept in `$state(…)`. When the fix is out, `first` leaves `packages/ui/src/lib/modal.tsx` and `options` reads `open` again.

## Code

Not reduced further. It needs `packages/ui` as of commit 57df2749.

```tsx
function Side({ children, ...props }: SheetProps & { children?: Children }) {
  return (
    <Sheet {...props}>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent>
        <SheetTitle>Title</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function Page() {
  let open = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (open = !open)}>Turn</button>
      <Side open={open} />
    </div>
  );
}
```

`Sheet` hands `open` to `ModalRoot`, which provides `{ id, modal, dismissable, nested, options: { open: (open === undefined && defaultOpen) || undefined } }`. Only `options` reads `open`.

## Expected

It builds, as it does when `Page` uses `Sheet` directly. If one field follows state, the others do not.

## What happened

`SS1104` at `sheet.tsx` and `drawer.tsx` ("The field `id` follows state"), `SS1900` at `modal.tsx` for `root!.modal`, and errors in `slot.tsx` and `button.tsx`. `id` comes from `$id()` and `modal` from a prop that nobody passes.

With `open` taken out of `options`, the same page builds.

## What does not show it

Each of these builds with a live `open` through a wrapper: a context of the same shape in plain elements, one object given to two contexts, a `throw` that reads `id`, a spread of a function's result that is given `id`, and the real `ModalRoot` with `ModalTrigger`, `ModalPortal` or `ModalClose` alone.
