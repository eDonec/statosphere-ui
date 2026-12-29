import { Head } from "statosphere";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";

export default function Page() {
  return (
    <main>
      <Head>
        <title>Warnings</title>
      </Head>
      <ToggleGroup defaultValue={["one"]}>
        <ToggleGroupItem>One</ToggleGroupItem>
        <ToggleGroupItem value="two">Two</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup value={["one"]}>
        <ToggleGroupItem>One</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup defaultValue={[]}>
        <ToggleGroupItem>One</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup>
        <ToggleGroupItem>One</ToggleGroupItem>
      </ToggleGroup>
    </main>
  );
}
