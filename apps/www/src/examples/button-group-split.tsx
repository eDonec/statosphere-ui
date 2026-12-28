import { IconPlus } from "@statosphere/ui/icons/tabler";

import { Button } from "@statosphere/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@statosphere/ui/button-group";

export default function ButtonGroupSplit() {
  return (
    <ButtonGroup>
      <Button variant="secondary">Button</Button>
      <ButtonGroupSeparator />
      <Button size="icon" variant="secondary">
        <IconPlus />
      </Button>
    </ButtonGroup>
  );
}
