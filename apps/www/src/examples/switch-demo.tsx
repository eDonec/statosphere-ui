import { Label } from "@statosphere/ui/label";
import { Switch } from "@statosphere/ui/switch";

export default function SwitchDemo() {
  return (
    <div class="flex items-center space-x-2">
      <Switch id="airplane-mode" />
      <Label for="airplane-mode">Airplane Mode</Label>
    </div>
  );
}
