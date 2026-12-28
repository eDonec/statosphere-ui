import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";

export default function AvatarDemo() {
  return (
    <Avatar>
      <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" class="grayscale" />
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>
  );
}
