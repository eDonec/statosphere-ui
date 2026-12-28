# A component with a behaviour on its root cannot be given state or a handler

Severity: high. `statosphere` 0.4.0.

## Smallest code

```ts
export default (image: HTMLImageElement) => {
  image.dataset.status = image.complete ? "loaded" : "loading";
};
```

```tsx
import status from "./status.client";

function Picture(props: JSX.IntrinsicElements["img"]) {
  return <img use={status} {...props} />;
}

export function Gallery() {
  let source = $state("/a.png");
  return (
    <div>
      <button type="button" onClick={() => (source = "/b.png")}>Next</button>
      <Picture src={source} alt="" />
    </div>
  );
}
```

## Expected

It compiles. The element starts the script of the component, which writes `src`, and the behaviour. The two do not meet: the behaviour gets the element and its fixed props.

## What happened

`SS1410 use is on the root of the live component Picture.` One page that passes state or a handler forbids it for the whole site. The author of a library component cannot know that: any attribute of any component may follow state in some page. The fix, another element inside or around, changes the markup, and an `<img>` or `<input>` holds no element.

The build refuses the other direction too: `function Me() { return <Avatar><img onLoad={�} /></Avatar>; }` is a live component whose root is the element of a behaviour.

## Blocks

`onClick`, `hidden={…}` or `data-disabled={…}` from state on `Avatar` and `InputGroup`, which have a behaviour on their root, and the same for each component made of one element and a behaviour.
