import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";

export default function AvatarWithBadge() {
  return (
    <Avatar>
      <AvatarImage src="/avatars/amira.svg" alt="@amira" />
      <AvatarFallback>AH</AvatarFallback>
      <AvatarBadge class="bg-green-600 dark:bg-green-800" />
    </Avatar>
  );
}
