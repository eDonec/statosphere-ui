import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";

export default function Page() {
  return (
    <Collapsible>
      <CollapsibleTrigger>Toggle</CollapsibleTrigger>
      <CollapsibleContent>Content</CollapsibleContent>
    </Collapsible>
  );
}
