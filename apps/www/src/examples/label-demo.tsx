import { Checkbox } from "@statosphere/ui/checkbox";
import { Label } from "@statosphere/ui/label";

export default function LabelDemo() {
  return (
    <div class="flex gap-2">
      <Checkbox id="terms" />
      <Label for="terms">Accept terms and conditions</Label>
    </div>
  );
}
