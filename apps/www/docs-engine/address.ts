export function address(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const [, path = "", rest = ""] = /^([^?#]*)(.*)$/.exec(href) ?? [];
  const plain = path.replace(/^\/docs\/components\/(base|radix|aria)(?=\/|$)/, "/docs/components");
  return plain.endsWith("/") || /\.[a-z0-9]+$/.test(plain) ? plain + rest : `${plain}/${rest}`;
}
