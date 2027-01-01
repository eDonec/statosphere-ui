import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@statosphere/ui/avatar"
import { Badge } from "@statosphere/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"

const usernames = [
  "amira",
  "jonas",
  "mei",
  "diego",
  "nia",
  "ravi",
  "sofia",
  "omar",
  "clara",
  "petra",
  "samuel",
  "hana",
]

export function Contributors() {
  return (
    <Card class="max-w-sm">
      <CardHeader>
        <CardTitle>
          Contributors <Badge variant="secondary">312</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-2">
          {usernames.map((username) => (
            <Avatar class="grayscale">
              <AvatarImage
                src={`/avatars/${username}.svg`}
                alt={username}
              />
              <AvatarFallback>{username.charAt(0)}</AvatarFallback>
            </Avatar>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <a href="#" class="text-sm underline underline-offset-4">
          + 810 contributors
        </a>
      </CardFooter>
    </Card>
  )
}
