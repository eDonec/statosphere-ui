import { buttonVariants } from "@statosphere/ui/button";
import { ArrowRightIcon } from "@statosphere/ui/icons/lucide";
import { ArticleDirectory } from "../sera/article-directory";
import { AudienceAnalytics } from "../sera/audience-analytics";
import { EditArticle } from "../sera/edit-article";
import { EmptyState } from "../sera/empty-state";
import { MediaLibrary } from "../sera/media-library";
import { MediaLibraryTable } from "../sera/media-library-table";
import { Meta } from "../shell/meta";
import { PageActions, PageHeader, PageHeaderDescription, PageHeaderHeading } from "../shell/page-header";
import { Sera } from "../styles/sera";
import "../sera/sera.css";

const title = "Introducing Sera";
const description = "Minimal. Editorial. Typographic. Underline Controls and Uppercase Headings. Shaped by Print Design Principles.";

const Picture = ({ name }: { name: string }) => (
  <div class="sera-taupe overflow-hidden bg-muted px-4 py-2 first:pt-4 last:pb-4">
    <img src={`/images/${name}-light.png`} alt={name} width={1440} height={900} loading="lazy" class="dark:hidden" />
    <img src={`/images/${name}-dark.png`} alt={name} width={1440} height={900} loading="lazy" class="hidden dark:block" />
  </div>
);

export default () => (
  <div class="sera-page">
    <Meta title={title} description={description} picture="site" />
    <Sera />
    <PageHeader>
      <PageHeaderHeading class="font-(family-name:--font-playfair-display) text-[2.875rem] tracking-tight!">{title}</PageHeaderHeading>
      <PageHeaderDescription class="max-w-2xl text-pretty md:text-balance">{description}</PageHeaderDescription>
      <PageActions>
        <a href="/create/?preset=b4xFeBLg4O" data-slot="button" class={buttonVariants({ size: "sm" })}>
          Open in Create
          <ArrowRightIcon data-icon="inline-end" />
        </a>
      </PageActions>
    </PageHeader>
    <div class="mt-8 flex flex-col overflow-hidden md:hidden">
      {["sera-01", "sera-03", "sera-02", "sera-06"].map((name) => (
        <Picture name={name} />
      ))}
    </div>
    <div class="style-sera container-wrapper hidden flex-1 flex-col section-soft px-0 md:flex md:px-2 md:py-12">
      <div class="container flex flex-1 flex-col gap-10 px-0 3xl:max-w-[2000px] md:px-6">
        <AudienceAnalytics />
        <ArticleDirectory />
        <EmptyState />
        <EditArticle />
        <MediaLibrary />
        <MediaLibraryTable />
      </div>
    </div>
  </div>
);
