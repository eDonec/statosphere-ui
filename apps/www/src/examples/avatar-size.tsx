import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";

export default function AvatarSizeExample() {
  return (
    <div class="flex flex-wrap items-center gap-2 grayscale">
      <Avatar size="sm">
        <AvatarImage src="/avatars/amira.svg" alt="@amira" />
        <AvatarFallback>AH</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="/avatars/amira.svg" alt="@amira" />
        <AvatarFallback>AH</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src="/avatars/amira.svg" alt="@amira" />
        <AvatarFallback>AH</AvatarFallback>
      </Avatar>
    </div>
  );
}
