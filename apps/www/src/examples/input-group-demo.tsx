import { Search } from "@statosphere/ui/icons/lucide";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@statosphere/ui/input-group";

export default function InputGroupDemo() {
  return (
    <InputGroup class="max-w-xs">
      <InputGroupInput placeholder="Search..." />
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">12 results</InputGroupAddon>
    </InputGroup>
  );
}
