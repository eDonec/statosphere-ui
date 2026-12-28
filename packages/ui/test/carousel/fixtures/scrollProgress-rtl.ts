import type { Dimensions } from "../dom.ts";

export const FIXTURE_SCROLL_PROGRESS_RTL_1: Dimensions = {
  containerOffset: { offsetWidth: 1000, offsetHeight: 190, offsetTop: 0, offsetLeft: 0 },
  slideOffsets: [
    { offsetWidth: 800, offsetHeight: 190, offsetTop: 0, offsetLeft: 200 },
    { offsetWidth: 400, offsetHeight: 190, offsetTop: 0, offsetLeft: -200 },
    { offsetWidth: 200, offsetHeight: 190, offsetTop: 0, offsetLeft: -400 },
    { offsetWidth: 500, offsetHeight: 190, offsetTop: 0, offsetLeft: -900 },
    { offsetWidth: 300, offsetHeight: 190, offsetTop: 0, offsetLeft: -1200 },
  ],
  endMargin: { property: "marginLeft", value: 0 },
};

export const FIXTURE_SCROLL_PROGRESS_RTL_2: Dimensions = {
  containerOffset: { offsetWidth: 1000, offsetHeight: 190, offsetTop: 0, offsetLeft: 0 },
  slideOffsets: [
    { offsetWidth: 800, offsetHeight: 190, offsetTop: 0, offsetLeft: 190 },
    { offsetWidth: 400, offsetHeight: 190, offsetTop: 0, offsetLeft: -230 },
    { offsetWidth: 200, offsetHeight: 190, offsetTop: 0, offsetLeft: -450 },
    { offsetWidth: 500, offsetHeight: 190, offsetTop: 0, offsetLeft: -970 },
    { offsetWidth: 300, offsetHeight: 190, offsetTop: 0, offsetLeft: -1290 },
  ],
  endMargin: { property: "marginLeft", value: 10 },
};
