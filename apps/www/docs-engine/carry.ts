const PICTURE = /"(\/avatars\/([a-z]+)\.svg)"/g;

const inline = (drawing: string): string =>
  `data:image/svg+xml,${drawing.trim().replaceAll('"', "'").replaceAll("%", "%25").replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}`;

export const carry = async (code: string, drawing: (path: string) => Promise<string>): Promise<string> => {
  const pictures = new Map([...code.matchAll(PICTURE)].map(([, path = "", name = ""]) => [path, `${name}Picture`]));
  if (pictures.size === 0) return code;
  const constants = await Promise.all([...pictures].map(async ([path, name]) => `const ${name} =\n  "${inline(await drawing(path))}";\n`));
  const named = code.replace(/(=?)"(\/avatars\/[a-z]+\.svg)"/g, (_, attribute: string, path: string) => (attribute ? `={${pictures.get(path)}}` : pictures.get(path)!));
  const end = [...named.matchAll(/^(?:import [^;]*?|\} )from "[^"]+";?\n/gm)].at(-1);
  const at = end ? end.index + end[0].length : 0;
  return `${named.slice(0, at)}\n${constants.join("")}${named.slice(at)}`;
};
