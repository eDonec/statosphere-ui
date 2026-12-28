import { Button } from "@statosphere/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@statosphere/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { Textarea } from "@statosphere/ui/textarea";

const hidden = "hidden group-has-[:user-invalid]/field:block";

export default function FormNativeDemo() {
  return (
    <Card class="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Bug Report</CardTitle>
        <CardDescription>Help us improve by reporting bugs you encounter.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-native-demo" action="#">
          <FieldGroup>
            <Field>
              <FieldLabel for="form-native-title">Bug Title</FieldLabel>
              <Input
                id="form-native-title"
                required
                minlength={5}
                maxlength={32}
                placeholder="Login button not working on mobile"
                autocomplete="off"
                aria-describedby="form-native-title-error"
              />
              <FieldError id="form-native-title-error" class={hidden}>
                Bug title must be 5 to 32 characters.
              </FieldError>
            </Field>
            <Field>
              <FieldLabel for="form-native-description">Description</FieldLabel>
              <Textarea
                id="form-native-description"
                required
                minlength={20}
                maxlength={100}
                placeholder="I'm having an issue with the login button on mobile."
                rows={6}
                class="min-h-24 resize-none"
                aria-describedby="form-native-description-help form-native-description-error"
              />
              <FieldDescription id="form-native-description-help">
                Include steps to reproduce, expected behavior, and what actually happened.
              </FieldDescription>
              <FieldError id="form-native-description-error" class={hidden}>
                Description must be 20 to 100 characters.
              </FieldError>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="reset" variant="outline" form="form-native-demo">
            Reset
          </Button>
          <Button type="submit" form="form-native-demo">
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
