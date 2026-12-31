import { FieldError } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from "@statosphere/ui/input-group";
import { Label } from "@statosphere/ui/label";
import { NativeSelect, NativeSelectOption } from "@statosphere/ui/native-select";
import { Separator } from "@statosphere/ui/separator";
import { Progress } from "@statosphere/ui/progress";
import { Textarea } from "@statosphere/ui/textarea";
import { record } from "../record";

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

const issues: readonly { readonly message: string }[] = [{ message: "Too short" }, { message: "No digits" }];

export const Issues = () => <FieldError errors={issues} />;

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

export function Uncontrolled() {
  let busy = $state(false);
  return (
    <form>
      <Input aria-label="Input" disabled={busy} onInput={(event) => record("input", event.currentTarget.value)} />
      <Textarea aria-label="Textarea" disabled={busy} onInput={(event) => record("input", event.currentTarget.value)} />
      <NativeSelect aria-label="Select" disabled={busy} onChange={(event) => record("input", event.currentTarget.value)}>
        <NativeSelectOption value="a">A</NativeSelectOption>
        <NativeSelectOption value="b" selected>
          B
        </NativeSelectOption>
      </NativeSelect>
      <button type="button" onClick={() => (busy = !busy)}>
        Busy
      </button>
    </form>
  );
}

export function LiveGroup() {
  let presses = $state(0);
  return (
    <div>
      <InputGroup data-presses={presses} onClick={() => (presses += 1)}>
        <InputGroupInput aria-label="Address" />
        <InputGroupAddon>
          <span>https://</span>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
