import { Toggle } from "@statosphere/ui/toggle";

export default function Page() {
  return (
    <main>
      <Toggle defaultPressed>Bold</Toggle>
      <Toggle variant="outline" size="sm">
        Italic
      </Toggle>
    </main>
  );
}
