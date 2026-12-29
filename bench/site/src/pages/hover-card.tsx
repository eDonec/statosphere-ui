import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";

export default function Page() {
  return (
    <main>
      <HoverCard>
        <HoverCardTrigger href="/">Hover</HoverCardTrigger>
        <HoverCardContent>The framework of the page</HoverCardContent>
      </HoverCard>
    </main>
  );
}
