const special: Readonly<Record<string, string>> = { dm: "DM", ibm: "IBM", eb: "EB", jetbrains: "JetBrains" };

export const titleOf = (name: string): string =>
  name
    .split("-")
    .map((word) => special[word] ?? word[0]!.toUpperCase() + word.slice(1))
    .join(" ");
