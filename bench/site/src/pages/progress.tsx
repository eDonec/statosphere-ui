import { Progress, ProgressLabel, ProgressValue } from "@statosphere/ui/progress";

export default function Page() {
  return (
    <main>
      <Progress value={40}>
        <ProgressLabel>Upload</ProgressLabel>
        <ProgressValue />
      </Progress>
    </main>
  );
}
