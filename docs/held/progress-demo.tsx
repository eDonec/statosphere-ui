import { Progress } from "@statosphere/ui/progress";

export default function ProgressDemo() {
  let progress = $state(13);

  $effect(() => {
    const timer = setTimeout(() => (progress = 66), 500);
    return () => clearTimeout(timer);
  });

  return <Progress value={progress} class="w-[60%]" />;
}
