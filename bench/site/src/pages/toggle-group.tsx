import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";

export default function Page() {
  return (
    <main>
      <ToggleGroup variant="outline" defaultValue={["a"]}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
      </ToggleGroup>
    </main>
  );
}
