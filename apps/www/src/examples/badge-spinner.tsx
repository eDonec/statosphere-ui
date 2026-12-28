import { Badge } from "@statosphere/ui/badge";
import { Spinner } from "@statosphere/ui/spinner";

export default function BadgeWithSpinner() {
  return (
    <div class="flex flex-wrap gap-2">
      <Badge variant="destructive">
        <Spinner data-icon="inline-start" />
        Deleting
      </Badge>
      <Badge variant="secondary">
        Generating
        <Spinner data-icon="inline-end" />
      </Badge>
    </div>
  );
}
