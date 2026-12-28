import { FieldError } from "@statosphere/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from "@statosphere/ui/input-group";
import { Label } from "@statosphere/ui/label";
import { Separator } from "@statosphere/ui/separator";
import { Progress } from "@statosphere/ui/progress";

export const Separators = () => (
  <div class="flex h-10 flex-col">
    <Separator />
    <Separator orientation="vertical" />
  </div>
);

export const Groups = () => (
  <div>
    <InputGroup>
      <InputGroupInput aria-label="Address" />
      <InputGroupAddon>
        <span>https://</span>
        <InputGroupButton>Copy</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupTextarea aria-label="Message" />
      <InputGroupAddon align="block-end">
        <span>120 characters</span>
      </InputGroupAddon>
    </InputGroup>
  </div>
);

export const Bars = () => (
  <div class="w-80">
    <Progress value={33} aria-label="Third" />
    <Progress value={0} aria-label="None" />
    <Progress value={null} aria-label="Unknown" />
  </div>
);

export function Errors() {
  let errors = $state<{ message?: string }[]>([]);
  return (
    <div>
      <Label for="name">Name</Label>
      <input id="name" />
      <button type="button" onClick={() => (errors = [{ message: "Too short" }])}>
        One
      </button>
      <button type="button" onClick={() => (errors = [{ message: "Too short" }, { message: "No digits" }, { message: "Too short" }])}>
        Two
      </button>
      <button type="button" onClick={() => (errors = [])}>
        None
      </button>
      <FieldError errors={errors} />
    </div>
  );
}

export function ChangingBar() {
  let value = $state(50);
  return (
    <div>
      <button type="button" onClick={() => (value = 77)}>
        Go on
      </button>
      <Progress value={value} aria-label="Download" />
    </div>
  );
}
