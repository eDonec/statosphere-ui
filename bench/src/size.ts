import { brotliCompressSync, constants, gzipSync } from "node:zlib";

export interface Size {
  raw: number;
  gzip: number;
  brotli: number;
}

export const none: Size = { raw: 0, gzip: 0, brotli: 0 };

export function sizeOf(text: string): Size {
  if (!text) return none;
  const bytes = Buffer.from(text);
  return {
    raw: bytes.length,
    gzip: gzipSync(bytes, { level: 9 }).length,
    brotli: brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
  };
}

export const add = (a: Size, b: Size): Size => ({ raw: a.raw + b.raw, gzip: a.gzip + b.gzip, brotli: a.brotli + b.brotli });
export const minus = (a: Size, b: Size): Size => ({ raw: a.raw - b.raw, gzip: a.gzip - b.gzip, brotli: a.brotli - b.brotli });
export const smaller = (a: Size, b: Size): boolean => a.raw < b.raw && a.gzip < b.gzip && a.brotli < b.brotli;

const block = /<script(?![^>]*(?:\bsrc=|ld\+json))[^>]*>([\s\S]*?)<\/script>/g;
export const writtenIn = (html: string): string => [...html.matchAll(block)].map(([, text]) => text ?? "").join("\n");
export const withoutScripts = (html: string): string => html.replaceAll(/<script[\s\S]*?<\/script>/g, "");
