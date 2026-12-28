import { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount } from "@statosphere/ui/avatar";

export default function Page() {
  return (
    <main>
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarImage src="https://example.com/a.png" alt="Ada" />
          <AvatarFallback delay={600}>AL</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </main>
  );
}
