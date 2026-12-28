interface Site {
  site: string;
  routes: readonly { route: string; url: string }[];
}

const hidden = /^\/(404|preview|view|lab)\b/;

export default ({ routes, site }: Site): string => {
  const entries = routes.filter(({ url }) => !hidden.test(url)).map(({ url }) => `<url><loc>${new URL(url, site).href}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
};
