import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";

export default function AvatarDemo() {
  return (
    <Avatar>
      <AvatarImage src="/avatars/amira.svg" alt="@amira" class="grayscale" />
      <AvatarFallback>AH</AvatarFallback>
    </Avatar>
  );
}
