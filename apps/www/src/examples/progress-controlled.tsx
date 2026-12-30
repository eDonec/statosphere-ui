import { Progress } from "@statosphere/ui/progress";
import { Slider } from "@statosphere/ui/slider";

export default function ProgressControlled() {
  let value = $state(50);

  return (
    <div class="flex w-full max-w-sm flex-col gap-4">
      <Progress value={value} class="w-full" />
      <Slider value={value} onValueChange={(next) => (value = next as number)} min={0} max={100} step={1} />
    </div>
  );
}
