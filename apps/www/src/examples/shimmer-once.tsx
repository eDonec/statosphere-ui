import { Button } from "@statosphere/ui/button";

export default function ShimmerOnce() {
  const text = $ref<HTMLParagraphElement>();

  return (
    <div class="flex flex-col items-center gap-4">
      <p ref={text} class="shimmer text-sm text-muted-foreground shimmer-duration-1100 shimmer-once">
        Generating response&hellip;
      </p>
      <Button variant="outline" size="sm" onClick={() => text.getAnimations().forEach((animation) => animation.play())}>
        Replay
      </Button>
    </div>
  );
}
