# A component cannot pass on a `value` that only some uses give

Severity: high. `statosphere` 0.4.0 to 0.7.0. It blocks every controlled text field.

## Smallest code

```tsx
export function Field({ value, ...props }: { value?: string } & Omit<JSX.IntrinsicElements["input"], "value">) {
  return <input {...props} value={value} />;
}

export function Form() {
  let text = $state("");
  let busy = $state(false);
  return (
    <form>
      <Field value={text} onInput={(event) => (text = event.currentTarget.value)} />
      <Field disabled={busy} />
      <button type="button" onClick={() => (busy = !busy)}>Busy</button>
    </form>
  );
}
```

## Expected

It compiles. The first use binds `value`. The second is given none, known in the build, so its script never touches the value.

## What happened

`SS1142 value is bound to a value of type string | undefined, which the control cannot hold.` With `value` left in the spread, the use that gives state is refused too. The fix that the message names, a first value of `""`, compiles and loses input:

- The script of the second use writes `""` when it starts and at each `pageshow`. What a visitor typed before the script ran is gone, and so is what stood in the form when they come back with the Back button.
- A `<select>` without `value` loses its `selected` option at once.

Checked in Chrome: hold back the scripts, type "early", let them go. With `value` in the spread the field keeps "early". With the default `""` it is empty.

## Blocks

`value` from state on `Input`, `Textarea`, `NativeSelect`, `InputGroupInput` and `InputGroupTextarea`. They keep `value` in the spread until then: a page that passes state is refused, and none loses what was typed.

Still in 0.7.0: `SS1142` for the smallest code, where `value` is written on the element. Left in the spread, `value` from state works on an `<input>` now, also when another use gives none: that one keeps what was typed before the script ran. `Input` and `InputGroupInput` need nothing more. On a `<textarea>` or a `<select>` the spread is refused with `SS1900`, and its fix leads back to `SS1142`.
