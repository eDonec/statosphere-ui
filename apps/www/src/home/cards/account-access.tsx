import {
  AlertCircleIcon,
  ArrowRight01Icon,
  SquareLock02Icon,
} from "@statosphere/ui/icons/hugeicons";

import { Button } from "@statosphere/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card";
import { Field, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@statosphere/ui/item";

export function AccountAccess() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Access</CardTitle>
        <CardDescription>
          Update your credentials or re-authenticate.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel for="email-address">Email Address</FieldLabel>
            <Input
              id="email-address"
              type="email"
              placeholder="artist@studio.inc"
            />
          </Field>
          <Field>
            <div class="flex items-center justify-between">
              <FieldLabel for="current-password">
                Current Password
              </FieldLabel>
              <a
                href="#"
                class="text-xs font-medium tracking-wider text-muted-foreground uppercase hover:text-foreground"
              >
                Forgot?
              </a>
            </div>
            <Input
              id="current-password"
              type="password"
              placeholder="••••••••••••••••••••••••"
            />
          </Field>
        </FieldGroup>
      </CardContent>
      <CardFooter class="flex-col gap-4">
        <Button class="w-full">
          <SquareLock02Icon />
          Update Security
        </Button>
        <Item variant="muted" render={(props) => <a href="#" {...props} />}>
          <ItemMedia variant="icon">
            <AlertCircleIcon class="text-destructive" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Danger Zone</ItemTitle>
            <ItemDescription class="line-clamp-1">
              Archive account and remove catalog
            </ItemDescription>
          </ItemContent>
          <ArrowRight01Icon class="size-4" />
        </Item>
      </CardFooter>
    </Card>
  );
}
