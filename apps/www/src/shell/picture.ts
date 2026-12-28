import { readFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

type Node = { type: string; props: Record<string, unknown> };

const el = (type: string, props: Record<string, unknown>, ...children: (Node | string)[]): Node => ({
  type,
  props: { ...props, ...(children.length > 0 ? { children: children.length === 1 ? children[0] : children } : {}) },
});

const font = async (weight: 400 | 600) => ({
  name: "Geist",
  data: await readFile(`assets/geist/${weight}.otf`),
  weight,
  style: "normal" as const,
});

const line = (side: "top" | "bottom" | "left" | "right") => {
  const across = side === "top" || side === "bottom";
  const place = across ? { left: 0, right: 0, height: 1, borderTop: "1px solid #44403c" } : { top: 0, bottom: 0, width: 1, borderLeft: "1px dashed #44403c" };
  return el("div", { style: { position: "absolute", [side]: 64, ...place } });
};

const mark = el(
  "svg",
  { viewBox: "4 3.5 24.5 24.5", width: 48, height: 48, style: { position: "absolute", right: 96, bottom: 96 } },
  el("path", { d: "M4 4h11v11H4zM4 17h11v11H4zM17 17h11v11H17z", fill: "#fff" }),
  el("circle", { cx: 22.5, cy: 9.5, r: 6, fill: "#ffd21f" }),
);

export async function picture({ title, description }: { title: string; description: string }): Promise<Uint8Array> {
  const page = el(
    "div",
    { style: { display: "flex", width: "100%", height: "100%", background: "#000", color: "#fff", fontFamily: "Geist" } },
    line("left"),
    line("right"),
    line("top"),
    line("bottom"),
    mark,
    el(
      "div",
      { style: { position: "absolute", display: "flex", flexDirection: "column", justifyContent: "center", gap: 32, width: 896, top: 128, left: 128, right: 128, bottom: 128 } },
      el("div", { style: { fontWeight: 600, fontSize: title.length > 20 ? 64 : 80, lineHeight: 1.1, letterSpacing: "-0.04em", textWrap: "balance" } }, title),
      el("div", { style: { fontSize: description.length > 130 ? 32 : 40, lineHeight: 1.5, color: "#a8a29e", textWrap: "balance" } }, description),
    ),
  );
  const svg = await satori(page as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts: await Promise.all([font(400), font(600)]) });
  return new Resvg(svg).render().asPng();
}
