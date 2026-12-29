import { forwardKeys } from "../create/keys";
import { readParams, widthOf } from "./params";

const root = document.documentElement;
const embedded = parent !== self;

const show = (search: string): void => {
  const { body, heading, mono, scale, leading, flow, measure } = readParams(search);
  root.dataset.font = body;
  root.dataset.heading = heading;
  root.dataset.mono = mono;
  root.style.cssText = `--size:${scale}px;--leading:${leading};--flow:${flow};--measure:${widthOf(measure)}`;
};

show((embedded ? parent : self).location.search);

if (embedded) {
  addEventListener("message", ({ source, data }) => {
    if (source === parent && typeof data.typeset === "string") show(data.typeset);
  });
  forwardKeys();
}
