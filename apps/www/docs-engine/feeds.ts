import { groups, pages } from "docs:content";
import { changes, list } from "./changelog";

const bySlug = new Map(pages.map((page) => [page.url, page]));

const listed = `# ${list.meta.title}\n\n${list.meta.description}\n\n${changes.map(({ slug, meta }) => `- [${meta.title}](/docs/${slug}.md): ${meta.description}`).join("\n")}\n`;

export const markdownOf = (slug: string): string => {
  if (slug === list.slug) return listed;
  const page = pages.find((page) => page.slug === slug);
  if (!page) throw new Error(`There is no page ${slug}`);
  return page.markdown;
};

export const slugs = [...pages, list].map(({ slug }) => slug);

export const rss = (site: { name: string; url: string; description: string }): string => {
  const items = changes.map(({ meta, url }) => {
    const link = site.url + url;
    return `<item><title><![CDATA[${meta.title}]]></title><link>${link}</link><guid>${link}</guid><description><![CDATA[${meta.description}]]></description><pubDate>${new Date(meta.date ?? 0).toUTCString()}</pubDate></item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${site.name} Changelog</title><link>${site.url}</link><description>${site.description}</description><language>en-us</language><atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel></rss>
`;
};

export const llms = (site: { name: string; url: string; description: string }): string => {
  const sections = groups.map(({ title, pages: listed }) => {
    const lines = listed.flatMap(({ url, title: name }) => {
      const page = bySlug.get(url);
      return page ? [`- [${name}](${site.url}/docs${page.slug ? `/${page.slug}` : ""}.md): ${page.meta.description}`] : [];
    });
    return lines.length > 0 ? [`## ${title}\n\n${lines.join("\n")}`] : [];
  });
  return `# ${site.name}\n\n> ${site.description}\n\n${sections.flat().join("\n\n")}\n`;
};

export const search = (): string =>
  JSON.stringify(
    groups.flatMap(({ title: group, pages: listed }) =>
      listed.flatMap(({ url, title }) => {
        const page = bySlug.get(url);
        return page
          ? [{ group, title, url, description: page.meta.description, headings: page.toc.map(({ id, title: heading }) => ({ id, title: heading.replace(/<[^>]*>/g, "") })), text: page.text.slice(0, 1200) }]
          : [{ group, title, url, description: "", headings: [], text: "" }];
      }),
    ),
  );
