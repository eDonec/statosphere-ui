import { site } from "../config";
import { Benchmark } from "../compare/benchmark";
import { Cards } from "../home/cards";
import { Meta } from "../shell/meta";
import { Hero } from "../shell/page-header";
import { texts } from "../shell/texts";
import { Rhea } from "../styles/rhea";

const { title, description } = texts.home;

const data = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  url: site.url,
  name: site.name,
  description: site.description,
  inLanguage: "en-US",
  sameAs: [site.links.github],
};

export default function Home() {
  return (
    <div class="flex flex-1 flex-col">
      <Meta title={title} whole={`${site.name} - ${title}`} description={description} picture="home" />
      <Rhea />
      <script type="application/ld+json">{JSON.stringify(data).replaceAll("<", "\\u003c")}</script>
      <Hero
        wide
        class="md:[&_*]:[.container]:pb-8 lg:[&_*]:[.container]:pb-12"
        title={title}
        description={description}
        first={{ href: "/docs/installation/", label: "Get Started" }}
        second={{ href: "/docs/components/", label: "View Components" }}
      />
      <div class="container-wrapper flex-1 p-0">
        <div class="container overflow-hidden px-0 lg:max-w-none">
          <Cards />
        </div>
      </div>
      <Benchmark />
    </div>
  );
}
