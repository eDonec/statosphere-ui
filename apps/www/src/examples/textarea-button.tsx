import { Button } from "@statosphere/ui/button";
import { Textarea } from "@statosphere/ui/textarea";

export default function TextareaButton() {
  return (
    <div class="grid w-full gap-2">
      <Textarea placeholder="Type your message here." />
      <Button>Send message</Button>
    </div>
  );
}
