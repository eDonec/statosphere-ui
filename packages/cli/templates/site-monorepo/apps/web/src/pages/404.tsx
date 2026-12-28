import { Head } from "statosphere";

export default function NotFound() {
  return (
    <main class="flex min-h-svh flex-col gap-4 p-6 text-sm">
      <Head>
        <title>Page not found</title>
      </Head>
      <h1 class="font-medium">Page not found</h1>
      <p>
        There is nothing at this address. <a class="underline" href="/">Go to the home page</a>.
      </p>
    </main>
  );
}
