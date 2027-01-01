import { Badge } from "@statosphere/ui/badge";
import { Button } from "@statosphere/ui/button";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";

export default function CardImage() {
  return (
    <Card class="relative mx-auto w-full max-w-sm pt-0">
      <div class="absolute inset-0 z-30 aspect-video bg-black/35" />
      <img
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9' width='160' height='90'%3E%3Cpath fill='%23a1a1aa' d='M0 0h16v9H0z'/%3E%3Cpath fill='%2352525b' d='M0 7l4-3 4 3 5-5 3 3v4H0z'/%3E%3C/svg%3E"
        alt="Event cover"
        class="relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40"
      />
      <CardHeader>
        <CardAction>
          <Badge variant="secondary">Featured</Badge>
        </CardAction>
        <CardTitle>Design systems meetup</CardTitle>
        <CardDescription>A practical talk on component APIs, accessibility, and shipping faster.</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button class="w-full">View Event</Button>
      </CardFooter>
    </Card>
  );
}
