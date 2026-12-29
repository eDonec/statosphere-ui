# The dev client throws when its connection breaks

StatoSphere 0.5.0. Severity: low.

## Code

A page with a frame of the same site, and a button that sends the frame to another page:

```tsx
export const Preview = () => (
  <>
    <iframe src="/one/" />
    <button type="button" onClick={() => document.querySelector("iframe")!.contentWindow!.location.replace("/two/")}>
      Next
    </button>
  </>
);
```

## Expected

On the dev server, nothing in the console.

## What happened

```text
SyntaxError: "undefined" is not valid JSON
    at JSON.parse (<anonymous>)
    at EventSource.<anonymous> (/_stato/dev.js)
```

The stream has an event that is named `error`, and the browser fires its own event of that name when a connection ends. That one has no `data`. A listener that returns when `event.data` is missing is enough.

## What it blocks

Nothing. The error is noise in the console of `/create` and `/typeset`, on the dev server only.
