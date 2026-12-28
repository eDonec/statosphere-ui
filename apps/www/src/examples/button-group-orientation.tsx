import { MinusIcon, PlusIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup } from "@statosphere/ui/button-group";

export default function ButtonGroupOrientation() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Media controls" class="h-fit">
      <Button variant="outline" size="icon">
        <PlusIcon />
      </Button>
      <Button variant="outline" size="icon">
        <MinusIcon />
      </Button>
    </ButtonGroup>
  );
}
