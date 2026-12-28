import type { Page } from "../model";

export const Origin = ({ page: { meta, slug } }: { page: Page }) =>
  meta.origin ? (
    <p class="mt-1 text-sm text-muted-foreground">
      From the changelog of {meta.origin}, written by its team.{" "}
      <a class="underline underline-offset-4 hover:text-foreground" href={`https://ui.shadcn.com/docs/${slug}`}>
        Read the original
      </a>
    </p>
  ) : null;
