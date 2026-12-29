import { pages } from "docs:content";

const at = (date = "") => Date.parse(date) || 0;

export const list = { slug: "changelog", meta: { title: "Changelog", description: "Latest updates and announcements." } };

export const changes = pages.filter(({ slug }) => slug.startsWith("changelog/")).toSorted((a, b) => at(b.meta.date) - at(a.meta.date));
