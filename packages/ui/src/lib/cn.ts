import { cn as merge } from "cn";

export type ClassValue = string | number | boolean | null | undefined | readonly ClassValue[] | { readonly [name: string]: unknown };

export const cn = (...values: ClassValue[]): string => merge(...(values as Parameters<typeof merge>));
