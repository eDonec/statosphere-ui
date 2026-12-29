import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Label } from "@statosphere/ui/label";
import { Slider } from "@statosphere/ui/slider";

function Dial({ id, label, start, max, step }: { id: string; label: string; start: number; max: number; step: number }) {
  let value = $state(start);
  return (
    <div class="grid gap-4">
      <div class="flex items-center justify-between">
        <Label for={id}>{label}</Label>
        <span class="w-12 rounded-md border border-transparent px-2 py-0.5 text-end text-sm text-muted-foreground hover:border-border">{value}</span>
      </div>
      <Slider id={id} max={max} step={step} defaultValue={start} onValueChange={(next) => (value = next as number)} aria-label={label} />
    </div>
  );
}

export const Knob = ({ text, ...dial }: { id: string; label: string; start: number; max: number; step: number; text: string }) => (
  <div class="grid gap-2 pt-2">
    <HoverCard>
      <HoverCardTrigger delay={200} render={(props) => <div {...props} />}>
        <Dial {...dial} />
      </HoverCardTrigger>
      <HoverCardContent align="start" side="left" class="w-[260px] text-sm">
        {text}
      </HoverCardContent>
    </HoverCard>
  </div>
);
