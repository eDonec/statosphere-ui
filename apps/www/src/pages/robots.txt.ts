import { site } from "../config";

export default () => `User-Agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`;
