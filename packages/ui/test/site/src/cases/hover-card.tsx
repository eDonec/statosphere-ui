import { Button } from "@statosphere/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";

export const Basic = () => (
  <div style="padding: 120px">
    <HoverCard>
      <HoverCardTrigger href="#there" delay={0} closeDelay={0}>
        Link
      </HoverCardTrigger>
      <HoverCardContent>
        <p>Card</p>
        <a href="#in">Inside</a>
      </HoverCardContent>
    </HoverCard>
    <button type="button" style="margin-left: 400px">
      Else
    </button>
  </div>
);

export const Default = () => (
  <div style="padding: 120px">
    <HoverCard>
      <HoverCardTrigger render={<Button variant="link" />}>Link</HoverCardTrigger>
      <HoverCardContent side="right" align="start" sideOffset={10} alignOffset={0}>
        Card
      </HoverCardContent>
    </HoverCard>
  </div>
);

export const Opened = () => (
  <div style="padding: 120px">
    <HoverCard defaultOpen>
      <HoverCardTrigger href="#there">Link</HoverCardTrigger>
      <HoverCardContent>Card</HoverCardContent>
    </HoverCard>
  </div>
);
