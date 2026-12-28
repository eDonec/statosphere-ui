import { site } from "../config";

const count = async (): Promise<string | undefined> => {
  try {
    const answer = await fetch(site.links.github.replace("github.com", "api.github.com/repos"), { signal: AbortSignal.timeout(3000) });
    const { stargazers_count: stars } = (await answer.json()) as { stargazers_count?: number };
    if (!stars) return undefined;
    return stars >= 1000 ? `${Math.round(stars / 1000)}k` : stars.toLocaleString("en-US");
  } catch {
    return undefined;
  }
};

let known: Promise<string | undefined> | undefined;

export const stars = () => (known ??= count());
