import { IconGitBranch, IconGitFork } from "@statosphere/ui/icons/tabler";
import { Button } from "@statosphere/ui/button";

export default function ButtonWithIcon() {
  return (
    <div class="flex gap-2">
      <Button variant="outline">
        <IconGitBranch data-icon="inline-start" /> New Branch
      </Button>
      <Button variant="outline">
        Fork
        <IconGitFork data-icon="inline-end" />
      </Button>
    </div>
  );
}
