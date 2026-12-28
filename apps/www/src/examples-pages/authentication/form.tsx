import { Button } from "@statosphere/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { Spinner } from "@statosphere/ui/spinner";
import { GitHubMark } from "../../shell/marks";

export function AuthenticationForm() {
  let loading = $state(false);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    loading = true;
    setTimeout(() => (loading = false), 3000);
  }

  return (
    <div class="grid gap-6">
      <form onSubmit={submit}>
        <FieldGroup>
          <Field>
            <FieldLabel class="sr-only" for="email">
              Email
            </FieldLabel>
            <Input id="email" placeholder="name@example.com" type="email" autocapitalize="none" autocomplete="email" autocorrect="off" disabled={loading} />
          </Field>
          <Field>
            <Button type="submit" disabled={loading}>
              {loading && <Spinner />}
              Sign In with Email
            </Button>
          </Field>
        </FieldGroup>
      </form>
      <FieldSeparator>Or continue with</FieldSeparator>
      <Button variant="outline" disabled={loading}>
        {loading ? <Spinner /> : <GitHubMark class="mr-2 h-4 w-4" />} GitHub
      </Button>
    </div>
  );
}
