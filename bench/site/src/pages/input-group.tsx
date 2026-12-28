import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea } from "@statosphere/ui/input-group";

export default function Page() {
  return (
    <main>
      <InputGroup>
        <InputGroupInput />
        <InputGroupTextarea />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
          <InputGroupButton>Copy</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </main>
  );
}
