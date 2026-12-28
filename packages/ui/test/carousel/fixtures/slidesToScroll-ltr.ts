import type { Dimensions } from "../dom.ts";

export const FIXTURE_SLIDES_TO_SCROLL_LTR_1: Dimensions = {
  containerOffset: { offsetWidth: 1000, offsetHeight: 190, offsetTop: 0, offsetLeft: 0 },
  slideOffsets: [
    { offsetWidth: 500, offsetHeight: 0, offsetTop: 0, offsetLeft: 0 },
    { offsetWidth: 500, offsetHeight: 0, offsetTop: 0, offsetLeft: 500 },
    { offsetWidth: 250, offsetHeight: 0, offsetTop: 0, offsetLeft: 1000 },
    { offsetWidth: 250, offsetHeight: 0, offsetTop: 0, offsetLeft: 1250 },
    { offsetWidth: 250, offsetHeight: 0, offsetTop: 0, offsetLeft: 1500 },
    { offsetWidth: 250, offsetHeight: 0, offsetTop: 0, offsetLeft: 1750 },
    { offsetWidth: 500, offsetHeight: 0, offsetTop: 0, offsetLeft: 2000 },
    { offsetWidth: 500, offsetHeight: 0, offsetTop: 0, offsetLeft: 2500 },
    { offsetWidth: 500, offsetHeight: 0, offsetTop: 0, offsetLeft: 3000 },
    { offsetWidth: 501, offsetHeight: 0, offsetTop: 0, offsetLeft: 3500 },
  ],
  endMargin: { property: "marginRight", value: 0 },
};

export const FIXTURE_SLIDES_TO_SCROLL_LTR_2: Dimensions = {
  containerOffset: { offsetWidth: 1000, offsetHeight: 190, offsetTop: 0, offsetLeft: 0 },
  slideOffsets: [
    { offsetWidth: 480, offsetHeight: 0, offsetTop: 0, offsetLeft: 20 },
    { offsetWidth: 480, offsetHeight: 0, offsetTop: 0, offsetLeft: 520 },
    { offsetWidth: 235, offsetHeight: 0, offsetTop: 0, offsetLeft: 1020 },
    { offsetWidth: 235, offsetHeight: 0, offsetTop: 0, offsetLeft: 1275 },
    { offsetWidth: 235, offsetHeight: 0, offsetTop: 0, offsetLeft: 1530 },
    { offsetWidth: 235, offsetHeight: 0, offsetTop: 0, offsetLeft: 1785 },
    { offsetWidth: 480, offsetHeight: 0, offsetTop: 0, offsetLeft: 2040 },
    { offsetWidth: 480, offsetHeight: 0, offsetTop: 0, offsetLeft: 2540 },
    { offsetWidth: 480, offsetHeight: 0, offsetTop: 0, offsetLeft: 3040 },
    { offsetWidth: 481, offsetHeight: 0, offsetTop: 0, offsetLeft: 3540 },
  ],
  endMargin: { property: "marginRight", value: 20 },
};

export const FIXTURE_SLIDES_TO_SCROLL_LTR_3: Dimensions = {
  containerOffset: { offsetWidth: 480, offsetHeight: 190, offsetTop: 0, offsetLeft: 0 },
  slideOffsets: [
    { offsetWidth: 576, offsetHeight: 190, offsetTop: 0, offsetLeft: 0 },
    { offsetWidth: 576, offsetHeight: 190, offsetTop: 0, offsetLeft: 576 },
    { offsetWidth: 576, offsetHeight: 190, offsetTop: 0, offsetLeft: 1152 },
    { offsetWidth: 576, offsetHeight: 190, offsetTop: 0, offsetLeft: 1728 },
    { offsetWidth: 576, offsetHeight: 190, offsetTop: 0, offsetLeft: 2304 },
    { offsetWidth: 576, offsetHeight: 190, offsetTop: 0, offsetLeft: 2880 },
  ],
  endMargin: { property: "marginRight", value: 0 },
};
