import { site } from "../config";
import { Meta } from "../shell/meta";
import { Hero } from "../shell/page-header";
import { texts } from "../shell/texts";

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
    <div class="style-luma flex flex-1 flex-col">
      <Meta title={title} whole={`${site.name} - ${title}`} description={description} picture="home" />
      <script type="application/ld+json">{JSON.stringify(data).replaceAll("<", "\\u003c")}</script>
      <Hero
        wide
        class="md:**:[.container]:pb-8 lg:**:[.container]:pb-12"
        title={title}
        description={description}
        first={{ href: "/docs/installation/", label: "Get Started" }}
        second={{ href: "/docs/components/", label: "View Components" }}
      />
    </div>
  );
}
