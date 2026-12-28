import { Icon } from "@statosphere/ui/icons";
import { ArrowUpIcon } from "@statosphere/ui/icons/lucide";
import { Part } from "@statosphere/ui/slot";
import { Button } from "@statosphere/ui/button";

export default function Home() {
  return (
    <main class="flex flex-wrap items-center gap-2 p-10">
      <Button variant="outline">Button</Button>
      <Button variant="outline" size="icon" aria-label="Submit">
        <ArrowUpIcon />
      </Button>
      <Button class="w-64" disabled>
        <Icon lucide="XIcon" tabler="IconX" hugeicons="Cancel01Icon" phosphor="XIcon" remixicon="RiCloseLine" /> Close
      </Button>
      <Part render={<Button variant="destructive" />} attributes={{ "data-slot": "test", class: "w-40" }}>Part</Part>
      <Part render={(props) => <a href="/" {...props} />} attributes={{ "data-slot": "test", class: "w-40" }}>Link</Part>
    </main>
  );
}
