import { buttonVariants } from "@statosphere/ui/button";
import { FieldDescription } from "@statosphere/ui/field";
import { AuthenticationForm } from "../../examples-pages/authentication/form";
import { Picture } from "../../examples-pages/picture";
import { Meta } from "../../shell/meta";
import { Vega } from "../../styles/vega";

export default function Authentication() {
  return (
    <>
      <Meta title="Authentication" description="Authentication forms built using the components." picture="examples" />
      <Vega />
      <Picture name="authentication" label="Authentication" height={843} />
      <div class="style-vega relative container hidden flex-1 shrink-0 items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        <a href="/examples/authentication/" class={buttonVariants({ variant: "ghost", class: "absolute top-4 end-4 z-10 md:top-8 md:end-8" })}>
          Login
        </a>
        <div class="relative hidden h-full flex-col p-10 text-primary lg:flex dark:border-e">
          <div class="absolute inset-0 bg-primary/5" />
          <div class="relative z-20 flex items-center text-lg font-medium">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="me-2 h-6 w-6" aria-hidden="true">
              <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
            </svg>
            Acme Inc
          </div>
          <div class="relative z-20 mt-auto">
            <blockquote class="leading-normal text-balance">
              &ldquo;This library has saved me countless hours of work and helped me deliver stunning designs to my clients faster than ever before.&rdquo; - Sofia Lindgren
            </blockquote>
          </div>
        </div>
        <div class="flex items-center justify-center lg:h-[1000px] lg:p-8">
          <div class="mx-auto flex w-full flex-col justify-center gap-6 sm:w-[350px]">
            <div class="flex flex-col gap-2 text-center">
              <h1 class="text-2xl font-semibold tracking-tight">Create an account</h1>
              <p class="text-sm text-muted-foreground">Enter your email below to create your account</p>
            </div>
            <AuthenticationForm />
            <FieldDescription class="px-6 text-center">
              By clicking continue, you agree to our <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.
            </FieldDescription>
          </div>
        </div>
      </div>
    </>
  );
}
