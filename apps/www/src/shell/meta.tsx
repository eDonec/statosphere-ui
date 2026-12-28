import { Head } from "statosphere";
import { site } from "../config";

export const Meta = ({ title, whole = `${title} - ${site.name}`, description, picture }: { title: string; whole?: string; description: string; picture?: string }) => (
  <Head>
    <title>{whole}</title>
    <meta name="description" content={description} />
    <meta property="og:title" content={whole} />
    <meta property="og:description" content={description} />
    {picture ? <meta property="og:image" content={`${site.url}/og/${picture}.png`} /> : null}
  </Head>
);
