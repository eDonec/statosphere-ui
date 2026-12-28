import { Switch } from "@statosphere/ui/switch";

export default function Page() {
  return (
    <main>
      <Switch name="mode" defaultChecked />
      <Switch size="sm" />
    </main>
  );
}
