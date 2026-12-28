import { writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

const to = new URL("../public/", import.meta.url);
const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#0a0a0a" d="M0 0h64v64H0z"/><path fill="#f3f4fc" d="M16 16h15v15H16zM16 33h15v15H16zM33 33h15v15H33z"/><circle cx="40.5" cy="23.5" r="8" fill="#ffd21f"/></svg>`;
const png = (width: number) => new Resvg(tile, { fitTo: { mode: "width", value: width } }).render().asPng();

writeFileSync(new URL("apple-touch-icon.png", to), png(180));
writeFileSync(new URL("icon-192.png", to), png(192));
writeFileSync(new URL("icon-512.png", to), png(512));

const small = png(32);
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(1, 4);
head.writeUInt8(32, 6);
head.writeUInt8(32, 7);
head.writeUInt16LE(1, 10);
head.writeUInt16LE(32, 12);
head.writeUInt32LE(small.length, 14);
head.writeUInt32LE(22, 18);
writeFileSync(new URL("favicon.ico", to), Buffer.concat([head, small]));
