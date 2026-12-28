import { Link2Icon } from "@statosphere/ui/icons/lucide";

import { ButtonGroup, ButtonGroupText } from "@statosphere/ui/button-group";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@statosphere/ui/input-group";
import { Label } from "@statosphere/ui/label";

export default function InputGroupButtonGroup() {
  return (
    <div class="grid w-full max-w-sm gap-6">
      <ButtonGroup>
        <ButtonGroupText render={<Label for="url" />}>https://</ButtonGroupText>
        <InputGroup>
          <InputGroupInput id="url" />
          <InputGroupAddon align="inline-end">
            <Link2Icon />
          </InputGroupAddon>
        </InputGroup>
        <ButtonGroupText>.com</ButtonGroupText>
      </ButtonGroup>
    </div>
  );
}
