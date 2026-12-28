import { Alert, AlertTitle, AlertDescription, AlertAction } from "@statosphere/ui/alert";

export default function Page() {
  return (
    <main>
      <Alert variant="destructive">
        <AlertTitle>Failed</AlertTitle>
        <AlertDescription>Try again.</AlertDescription>
        <AlertAction>Undo</AlertAction>
      </Alert>
    </main>
  );
}
