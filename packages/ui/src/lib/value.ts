const holds = <Name extends string>(value: unknown, name: Name): value is Record<Name, unknown> => !!value && typeof value === "object" && name in value;

export const isText = (label: unknown): label is string | number => typeof label === "string" || typeof label === "number";

const written = (value: unknown): string => (value === null || value === undefined ? "" : typeof value === "string" ? value : typeof value === "object" ? JSON.stringify(value) : String(value));

export const keyOf = (value: unknown): string => written(holds(value, "value") && holds(value, "label") ? value.value : value);

export const wordsOf = (value: unknown): string => {
  if (holds(value, "label") && isText(value.label)) return `${value.label}`;
  return holds(value, "value") ? written(value.value) : written(value);
};

export const nameIn = (value: unknown, names: Readonly<Record<string, string>>): string | undefined => {
  if (holds(value, "label") && value.label !== undefined) return isText(value.label) ? `${value.label}` : "";
  return names[keyOf(value)] ?? (value && typeof value === "object" ? wordsOf(value) : undefined);
};
