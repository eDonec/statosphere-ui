import { toast } from "@statosphere/ui/lib/sonner";

import { Button } from "@statosphere/ui/button";
import { Example, ExampleWrapper } from "./example";

export default function SonnerExample() {
  return (
    <ExampleWrapper>
      <SonnerBasic />
      <SonnerWithDescription />
    </ExampleWrapper>
  );
}

function SonnerBasic() {
  return (
    <Example title="Basic" class="items-center justify-center">
      <Button
        onClick={() => toast("Event has been created")}
        variant="outline"
        class="w-fit"
      >
        Show Toast
      </Button>
    </Example>
  );
}

function SonnerWithDescription() {
  return (
    <Example title="With Description" class="items-center justify-center">
      <Button
        onClick={() =>
          toast("Event has been created", {
            description: "Monday, January 3rd at 6:00pm",
          })
        }
        variant="outline"
        class="w-fit"
      >
        Show Toast
      </Button>
    </Example>
  );
}
