import { SearchIcon } from "@statosphere/ui/icons/lucide";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@statosphere/ui/input-group";
import { Kbd } from "@statosphere/ui/kbd";

export default function InputGroupKbd() {
  return (
    <InputGroup class="max-w-sm">
      <InputGroupInput placeholder="Search..." />
      <InputGroupAddon>
        <SearchIcon class="text-muted-foreground" />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <Kbd>⌘K</Kbd>
      </InputGroupAddon>
    </InputGroup>
  );
}
