import { Head } from "statosphere";
import { Button } from "@workspace/ui/components/button";

export default function Home() {
  return (
    <main class="flex min-h-svh p-6">
      <Head>
        <title>StatoSphere site</title>
        <meta name="description" content="A site built with StatoSphere." />
      </Head>
      <div class="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
        <div>
          <h1 class="font-medium">Project ready!</h1>
          <p>You may now add components and start building.</p>
          <p>We&apos;ve already added the button component for you.</p>
          <Button class="mt-2">Button</Button>
        </div>
        <div class="font-mono text-xs text-muted-foreground">
          (Press <kbd>d</kbd> to toggle dark mode)
        </div>
      </div>
    </main>
  );
}
