import {
  Example,
  ExampleWrapper,
} from "./example";
import { AspectRatio } from "@statosphere/ui/aspect-ratio";

export default function AspectRatioExample() {
  return (
    <ExampleWrapper class="max-w-4xl 2xl:max-w-4xl">
      <AspectRatio16x9 />
      <AspectRatio21x9 />
      <AspectRatio1x1 />
      <AspectRatio9x16 />
    </ExampleWrapper>
  );
}

function AspectRatio16x9() {
  return (
    <Example title="16:9" class="items-center justify-center">
      <AspectRatio
        ratio={16 / 9}
        class="rounded-lg bg-muted style-luma:rounded-3xl"
      >
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9' width='160' height='90'%3E%3Cpath fill='%23a1a1aa' d='M0 0h16v9H0z'/%3E%3Cpath fill='%2352525b' d='M0 7l4-3 4 3 5-5 3 3v4H0z'/%3E%3C/svg%3E"
          alt="Photo"
          class="h-full w-full rounded-lg object-cover grayscale dark:brightness-20 style-luma:rounded-3xl"
        />
      </AspectRatio>
    </Example>
  );
}

function AspectRatio1x1() {
  return (
    <Example title="1:1" class="items-start">
      <AspectRatio
        ratio={1 / 1}
        class="rounded-lg bg-muted style-luma:rounded-3xl"
      >
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9' width='160' height='90'%3E%3Cpath fill='%23a1a1aa' d='M0 0h16v9H0z'/%3E%3Cpath fill='%2352525b' d='M0 7l4-3 4 3 5-5 3 3v4H0z'/%3E%3C/svg%3E"
          alt="Photo"
          class="h-full w-full rounded-lg object-cover grayscale dark:brightness-20 style-luma:rounded-3xl"
        />
      </AspectRatio>
    </Example>
  );
}

function AspectRatio9x16() {
  return (
    <Example title="9:16" class="items-center justify-center">
      <AspectRatio
        ratio={9 / 16}
        class="rounded-lg bg-muted style-luma:rounded-3xl"
      >
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9' width='160' height='90'%3E%3Cpath fill='%23a1a1aa' d='M0 0h16v9H0z'/%3E%3Cpath fill='%2352525b' d='M0 7l4-3 4 3 5-5 3 3v4H0z'/%3E%3C/svg%3E"
          alt="Photo"
          class="h-full w-full rounded-lg object-cover grayscale dark:brightness-20 style-luma:rounded-3xl"
        />
      </AspectRatio>
    </Example>
  );
}

function AspectRatio21x9() {
  return (
    <Example title="21:9" class="items-center justify-center">
      <AspectRatio
        ratio={21 / 9}
        class="rounded-lg bg-muted style-luma:rounded-3xl"
      >
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9' width='160' height='90'%3E%3Cpath fill='%23a1a1aa' d='M0 0h16v9H0z'/%3E%3Cpath fill='%2352525b' d='M0 7l4-3 4 3 5-5 3 3v4H0z'/%3E%3C/svg%3E"
          alt="Photo"
          class="h-full w-full rounded-lg object-cover grayscale dark:brightness-20 style-luma:rounded-3xl"
        />
      </AspectRatio>
    </Example>
  );
}
