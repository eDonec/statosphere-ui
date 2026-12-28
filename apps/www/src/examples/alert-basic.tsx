import { CheckCircle2Icon } from "@statosphere/ui/icons/lucide";

import { Alert, AlertDescription, AlertTitle } from "@statosphere/ui/alert";

export default function AlertBasic() {
  return (
    <Alert class="max-w-md">
      <CheckCircle2Icon />
      <AlertTitle>Account updated successfully</AlertTitle>
      <AlertDescription>
        Your profile information has been saved. Changes will be reflected immediately.
      </AlertDescription>
    </Alert>
  );
}
