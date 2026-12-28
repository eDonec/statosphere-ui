import { Checkbox } from "@statosphere/ui/checkbox";

export default function Page() {
  return (
    <main>
      <Checkbox name="terms" defaultChecked />
      <Checkbox indeterminate />
    </main>
  );
}
