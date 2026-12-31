import { REGISTRY_URL, SITE_URL } from "./constants.ts";

const HIDDEN = "***";
const SHORTEST_IN_TEXT = 6;
const ADDRESS = /https?:\/\/[^\s"'<>]+/g;
const VALUE = /([?&][^=&#\s]+=)([^&#\s]*?)(?=[.,:;)]*(?:[&#\s]|$))/g;

const secrets = new Map<string, string>();

export function rememberSecret(value: string, name?: string) {
  if (value && !/^https?:\/\//.test(value) && !secrets.has(value)) {
    secrets.set(value, name ? `\${${name}}` : HIDDEN);
  }
}

const getForms = (value: string) =>
  new Set([
    value,
    encodeURI(value),
    encodeURIComponent(value),
    new URLSearchParams({ value }).toString().slice("value=".length),
  ]);

const known = () =>
  [...secrets]
    .flatMap(([value, shown]) => [...getForms(value)].map((form) => [form, shown] as const))
    .sort(([a], [b]) => b.length - a.length);

function hideInAddress(address: string) {
  if ([SITE_URL, REGISTRY_URL].some((own) => address === own || address.startsWith(`${own}/`))) {
    return address;
  }
  const forms = known();
  const nameOf = (text: string) => forms.find(([form]) => form === text)?.[1];
  const [, start, user = "", rest] = /^(https?:\/\/)([^/?#]*@)?(.*)$/s.exec(address)!;
  const query = rest.search(/[?#]/);
  const place = query === -1 ? rest : rest.slice(0, query);
  const segments = place.split("/").map((segment) => nameOf(segment) ?? segment);
  const values = query === -1 ? "" : rest.slice(query);
  return [
    start,
    user && `${HIDDEN}@`,
    segments.join("/"),
    values.replaceAll(VALUE, (_, key: string, value: string) => {
      const isHidden = value === "" || value === HIDDEN || /^\$\{\w+\}$/.test(value);
      return `${key}${isHidden ? value : (nameOf(value) ?? HIDDEN)}`;
    }),
  ].join("");
}

export function hideSecrets(text: string) {
  let shown = text.replaceAll(ADDRESS, hideInAddress);
  for (const [form, name] of known()) {
    if (form.length >= SHORTEST_IN_TEXT) {
      shown = shown.replaceAll(form, () => name);
    }
  }
  return shown;
}

export function hideSecretsIn<T>(value: T): T {
  if (typeof value === "string") {
    return hideSecrets(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map(hideSecretsIn) as T;
  }
  if (value instanceof Error) {
    return hideSecretsInError(value) as T;
  }
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, hideSecretsIn(entry)])) as T;
  }
  return value;
}

function hideSecretsInError(error: Error): Error {
  const cause = hideSecretsIn(error.cause);
  const message = hideSecrets(error.message);
  if (message === error.message && cause === error.cause) {
    return error;
  }
  const shown = new Error(message, cause === undefined ? undefined : { cause });
  shown.name = error.name;
  shown.stack = error.stack && hideSecrets(error.stack);
  return "code" in error ? Object.assign(shown, { code: error.code }) : shown;
}
