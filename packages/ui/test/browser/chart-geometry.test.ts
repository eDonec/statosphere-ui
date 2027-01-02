import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

type Tick = [text: string, place: number];
type Rect = [x: number, y: number, width: number, height: number];

const near = (seen: number[], wanted: number[]): void => {
  expect(seen, `${seen} is not ${wanted}`).toHaveLength(wanted.length);
  seen.forEach((value, at) => expect(Math.abs(value - wanted[at]!), `${seen} is not ${wanted}`).toBeLessThan(0.06));
};

const ticksOf = (page: Page, id: string, axis: "x" | "y"): Promise<Tick[]> =>
  page.getByTestId(id).evaluate((box, side) => {
    const from = box.getBoundingClientRect();
    return [...box.querySelectorAll(`.recharts-${side}Axis .recharts-cartesian-axis-tick`)]
      .filter((tick) => tick.checkVisibility() && +getComputedStyle(tick).opacity > 0.5)
      .map((tick): [string, number] => {
        const { left, top } = tick.getBoundingClientRect();
        return [tick.textContent!, side === "x" ? left - from.left : top - from.top];
      });
  }, axis);

const expectTicks = async (page: Page, id: string, axis: "x" | "y", wanted: Tick[]): Promise<void> => {
  const seen = await ticksOf(page, id, axis);
  expect(seen.map(([text]) => text)).toEqual(wanted.map(([text]) => text));
  near(
    seen.map(([, place]) => place),
    wanted.map(([, place]) => place),
  );
};

const rectsOf = (page: Page, id: string, selector = ".recharts-rectangle"): Promise<Rect[]> =>
  page.getByTestId(id).evaluate((box, wanted) => {
    const from = box.getBoundingClientRect();
    return [...box.querySelectorAll(wanted)]
      .filter((one) => one.checkVisibility())
      .map((one) => {
        if (!(one instanceof SVGGeometryElement)) return one.getBoundingClientRect();
        const [box, matrix] = [one.getBBox(), one.getScreenCTM()!];
        const [start, end] = [new DOMPoint(box.x, box.y).matrixTransform(matrix), new DOMPoint(box.x + box.width, box.y + box.height).matrixTransform(matrix)];
        return new DOMRect(start.x, start.y, end.x - start.x, end.y - start.y);
      })
      .map(({ x, y, width, height }): [number, number, number, number] => [x - from.x, y - from.y, width, height]);
  }, selector);

const expectBars = async (page: Page, id: string, wanted: Rect[]): Promise<void> => {
  const seen = await rectsOf(page, id);
  expect(seen).toHaveLength(wanted.length);
  seen.forEach((bar, at) => near(bar, wanted[at]!));
};

const pathsOf = (page: Page, id: string, selector: string): Promise<{ commands: string; numbers: number[] }[]> =>
  page.getByTestId(id).evaluate((box, wanted) => {
    const from = box.getBoundingClientRect();
    return [...box.querySelectorAll<SVGPathElement>(wanted)].map((path) => {
      const svg = path.ownerSVGElement!;
      const { x, y, width, height } = svg.getBoundingClientRect();
      const { width: across, height: down } = svg.viewBox.baseVal;
      const d = path.getAttribute("d")!;
      return {
        commands: d.replace(/[-\d.,\s]/g, ""),
        numbers: [...d.matchAll(/-?[\d.]+/g)].map(([number], at) => (at % 2 ? y - from.y + (+number / down) * height : x - from.x + (+number / across) * width)),
      };
    });
  }, selector);

const expectCurves = async (page: Page, id: string, selector: string, wanted: string[]): Promise<void> => {
  const seen = await pathsOf(page, id, selector);
  expect(seen.map(({ commands }) => commands)).toEqual(wanted.map((d) => d.replace(/[-\d.,\s]/g, "")));
  seen.forEach(({ numbers }, at) =>
    near(
      numbers,
      [...wanted[at]!.matchAll(/-?[\d.]+/g)].map(([number]) => +number),
    ),
  );
};

test.describe("Chart geometry", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test.describe("categorical domain", () => {
    test.beforeEach(({ visit }) => visit("chart-geometry/Categories"));

    test("should list items as literals and do not sort", async ({ page }) => expectTicks(page, "literals", "x", [["90", 25.714], ["100", 67.143], ["120", 108.571], ["170", 150], ["140", 191.429], ["150", 232.857], ["110", 274.286]]));
    test("should reverse ticks", async ({ page }) => expectTicks(page, "reversed", "x", [["90", 274.286], ["100", 232.857], ["120", 191.429], ["170", 150], ["140", 108.571], ["150", 67.143], ["110", 25.714]]));
    test("should replace domain of duplicates with array indexes", async ({ page }) => expectTicks(page, "duplicates", "x", [["90", 25.714], ["200", 67.143], ["260", 108.571], ["400", 150], ["280", 191.429], ["500", 232.857], ["200", 274.286]]));
    for (const count of [0, -1, 3, 7, 100, Infinity, NaN])
      test(`should ignore tickCount = ${count}`, async ({ page }) => expectTicks(page, `count ${count}`, "x", [["90", 25.714], ["200", 67.143], ["260", 108.571], ["400", 150], ["280", 191.429], ["500", 232.857], ["200", 274.286]]));
    test("should ignore user provided domain", async ({ page }) => expectTicks(page, "domain", "x", [["90", 25.714], ["200", 67.143], ["260", 108.571], ["400", 150], ["280", 191.429], ["500", 232.857], ["200", 274.286]]));
    test("should have no effect whatsoever on small numbers", async ({ page }) => expectTicks(page, "small", "x", [["0.1", 34], ["0.3", 92], ["0.5", 150], ["0.7", 208], ["0.9", 266]]));
    test("should have no effect whatsoever on decimal numbers", async ({ page }) => expectTicks(page, "decimals", "x", [["4.1", 34], ["6.3", 92], ["12.5", 150], ["3.7", 208], ["7.9", 266]]));
    test("should render array indexes when dataKey is not specified", async ({ page }) => expectTicks(page, "indexes", "x", [["0", 5], ["1", 83], ["2", 161], ["3", 239], ["4", 317], ["5", 395]]));
    test("should not render any ticks when dataKey is specified but does not match the data", async ({ page }) => expectTicks(page, "missing key", "x", []));
    test("Render duplicated ticks of XAxis", async ({ page }) => expectTicks(page, "names", "x", [["Page A", 80], ["Page B", 178], ["Page C", 276], ["Page D", 374], ["Page E", 472], ["Page F", 570]]));
    test("Render no ticks if type is category and data is empty", async ({ page }) => expectTicks(page, "no data", "x", []));
    test("should render string data correctly", async ({ page }) => expectTicks(page, "words", "x", [["Page A", 5], ["Page B", 103.333], ["Page C", 201.667], ["Page D", 300], ["Page E", 398.333], ["Page F", 496.667], ["Page G", 595]]));
    test("should render ticks formatted with tickFormatter", async ({ page }) => expectTicks(page, "formatted", "x", [0, 1, 2, 3, 4, 5].map((at): Tick => [`formatted: Page ${"ABCDEF"[at]}: ${at}`, 20 + 72 * at])));
    test("Don't render x-axis when hide is set to be true", async ({ page }) => {
      await expect(page.getByTestId("hidden").locator(".recharts-xAxis")).toHaveCount(0);
      expect((await rectsOf(page, "hidden", ".recharts-line"))[0]).toEqual([20, 20, 360, 360]);
    });
  });

  test.describe("numerical domain", () => {
    test.beforeEach(({ visit }) => visit("chart-geometry/Numbers"));

    test("should start from 0 and calculate domain max by default", async ({ page }) => expectTicks(page, "plain", "x", [["0", 5], ["45", 77.5], ["90", 150], ["135", 222.5], ["180", 295]]));
    test("should reverse ticks", async ({ page }) => expectTicks(page, "reversed", "x", [["0", 295], ["45", 222.5], ["90", 150], ["135", 77.5], ["180", 5]]));
    test("should render ticks from domain auto, auto", async ({ page }) => expectTicks(page, "auto auto", "x", [["75", 5], ["100", 77.5], ["125", 150], ["150", 222.5], ["175", 295]]));
    test("should render ticks from number, auto", async ({ page }) => expectTicks(page, "number auto", "x", [["-60", 5], ["0", 77.5], ["60", 150], ["120", 222.5], ["180", 295]]));
    test("should allow to expand the domain", async ({ page }) => expectTicks(page, "wide", "x", [["-500", 5], ["-250", 77.5], ["0", 150], ["250", 222.5], ["500", 295]]));
    test("should shrink down, but respect the data domain, if the provided domain is smaller than the data", async ({ page }) => {
      await expectTicks(page, "narrow 1", "x", [["-100", 5], ["-30", 80.185], ["40", 155.37], ["110", 230.556], ["170", 295]]);
      await expectTicks(page, "narrow 2", "x", [["90", 5], ["115", 90.294], ["140", 175.588], ["165", 260.882], ["175", 295]]);
      await expectTicks(page, "narrow 3", "x", [["90", 5], ["110", 77.5], ["130", 150], ["150", 222.5], ["170", 295]]);
    });
    test("should render one tick for domain that does not have any gap", async ({ page }) => expectTicks(page, "one value", "x", [["150", 150]]));
    test("should allow providing more tickCount", async ({ page }) => expectTicks(page, "seven", "x", [["0", 5], ["30", 53.333], ["60", 101.667], ["90", 150], ["120", 198.333], ["150", 246.667], ["180", 295]]));
    test("should allow providing less tickCount", async ({ page }) => expectTicks(page, "three", "x", [["0", 5], ["85", 150], ["170", 295]]));
    test("should show decimals in small numbers by default", async ({ page }) => expectTicks(page, "small", "x", [["0", 5], ["0.25", 77.5], ["0.5", 150], ["0.75", 222.5], ["1", 295]]));
    test("should generate nice rounded ticks even if the data has decimals in it", async ({ page }) => expectTicks(page, "decimals", "x", [["0", 5], ["4", 77.5], ["8", 150], ["12", 222.5], ["16", 295]]));
    test("should allow switching to number", async ({ page }) => expectTicks(page, "switched", "x", [["0", 5], ["150", 77.5], ["300", 150], ["450", 222.5], ["600", 295]]));
  });

  test.describe("value axis", () => {
    test.beforeEach(({ visit }) => visit("chart-geometry/Levels"));

    test("Should render 5 ticks", async ({ page }) => expectTicks(page, "area", "y", [["0", 395], ["100", 297.5], ["200", 200], ["300", 102.5], ["400", 5]]));
    test("Should render 5 ticks when domain={[ 0, 10000 ]}", async ({ page }) => expectTicks(page, "domain", "y", [["0", 395], ["2500", 297.5], ["5000", 200], ["7500", 102.5], ["10000", 5]]));
    test("Renders no ticks when dataKey is \"noExist\"", async ({ page }) => expectTicks(page, "missing key", "y", []));
    test("Should render 0 ticks when domain={[ 'auto', 'auto' ]} and dataKey is \"noExist\"", async ({ page }) => expectTicks(page, "missing key auto", "y", []));
    test("should render ticks", async ({ page }) => expectTicks(page, "ticks", "y", [["0", 395], ["400", 265], ["800", 135], ["1200", 5]]));
    test("Render ticks of YAxis when specify ticks", async ({ page }) => expectTicks(page, "close ticks", "y", [["4", 376.4]]));
    test("Render ticks reversed", async ({ page }) => expectTicks(page, "reversed", "y", [["0", 5], ["100", 102.5], ["200", 200], ["300", 297.5], ["400", 395]]));
    test("Should skip rendering ticks with empty text", async ({ page }) => expectTicks(page, "empty text", "y", [["sunny", 53.75], ["cloudy", 248.75], ["rain", 346.25]]));
    test("Should render the axis line without any ticks", async ({ page }) => {
      await expectTicks(page, "no ticks", "y", []);
      expect(await rectsOf(page, "no ticks", ".recharts-yAxis > .bg-current")).toEqual([[64.5, 5, 1, 390]]);
    });
    test("should render all labels in an example", async ({ page }) => expectTicks(page, "example 1", "y", [["0", 400], ["100", 302.5], ["200", 205], ["300", 107.5], ["400", 10]]));
    test("should render all labels in another example", async ({ page }) => expectTicks(page, "example 2", "y", [["0", 295], ["400", 222.5], ["800", 150], ["1200", 77.5], ["1600", 5]]));
    test("should render sum of stacked values", async ({ page }) => {
      await expectTicks(page, "stack of one", "y", [["0", 185], ["25", 140], ["50", 95], ["75", 50], ["100", 5]]);
      await expectTicks(page, "stack of two", "y", [["0", 185], ["75", 140], ["150", 95], ["225", 50], ["300", 5]]);
    });
    test("should render ticks between 0 and 1 with stackOffset = \"expand\"", async ({ page }) => expectTicks(page, "expanded", "y", [["0", 185], ["0.25", 140], ["0.5", 95], ["0.75", 50], ["1", 5]]));
    test("should render usual domain when without reference elements", async ({ page }) => expectTicks(page, "without a reference", "y", [["0", 185], ["300", 140], ["600", 95], ["900", 50], ["1200", 5]]));
    test("a reference dot outside should not extend domain", async ({ page }) => expectTicks(page, "with a reference", "y", [["0", 185], ["300", 140], ["600", 95], ["900", 50], ["1200", 5]]));
    test("should render the y-axis with given width in the prop", async ({ page }) => expect(await rectsOf(page, "width", ".recharts-yAxis")).toEqual([[45, 5, 50, 90]]));
    test("Render duplicated ticks of YAxis", async ({ page }) => expectTicks(page, "names", "y", [["Page A", 30], ["Page B", 80], ["Page C", 130], ["Page D", 180], ["Page E", 230], ["Page F", 280]]));
    test("Render no ticks if type is category and data is empty", async ({ page }) => expectTicks(page, "no names", "y", []));
    test("should render ticks formatted with tickFormatter", async ({ page }) => expectTicks(page, "formatted", "y", [0, 1, 2, 3, 4, 5].map((at): Tick => [`formatted: Page ${"ABCDEF"[at]}: ${at}`, 50 + 60 * at])));
    test("the ticks of decimals", async ({ page }) => expectTicks(page, "fractions", "y", [["0", 265], ["25", 200], ["50", 135], ["75", 70], ["100", 5]]));
  });

  test.describe("bar sizes", () => {
    test.beforeEach(({ visit }) => visit("chart-geometry/Sizes"));

    test("should render rectangles in horizontal Bar", async ({ page }) => expectBars(page, "plain", [[14.8, 413.333, 78, 81.667], [112.8, 331.667, 78, 163.333], [210.8, 250, 78, 245], [308.8, 168.333, 78, 326.667], [406.8, 86.667, 78, 408.333]]));
    test("should render rectangles when wrapped in custom Component", async ({ page }) => expectBars(page, "wrapped", [[14.8, 413.333, 78, 81.667], [112.8, 331.667, 78, 163.333], [210.8, 250, 78, 245], [308.8, 168.333, 78, 326.667], [406.8, 86.667, 78, 408.333]]));
    test("should render rectangles in vertical Bar", async ({ page }) => expectBars(page, "upright", [[65, 14.2, 71.667, 73], [65, 106.2, 143.333, 73], [65, 198.2, 215, 73], [65, 290.2, 286.667, 73], [65, 382.2, 358.333, 73]]));
    test("should make bars wider in horizontal chart", async ({ page }) => expectBars(page, "wider", [[14, 413.333, 79, 81.667], [112, 331.667, 79, 163.333], [210, 250, 79, 245], [308, 168.333, 79, 326.667], [406, 86.667, 79, 408.333]]));
    test("should make bars narrower in horizontal chart", async ({ page }) => expectBars(page, "narrower", [[15, 413.333, 77, 81.667], [113, 331.667, 77, 163.333], [211, 250, 77, 245], [309, 168.333, 77, 326.667], [407, 86.667, 77, 408.333]]));
    test("should make bars taller in vertical chart", async ({ page }) => expectBars(page, "taller", [[65, 14, 71.667, 74], [65, 106, 143.333, 74], [65, 198, 215, 74], [65, 290, 286.667, 74], [65, 382, 358.333, 74]]));
    test("should make bars shorter in vertical chart", async ({ page }) => expectBars(page, "shorter", [[65, 15, 71.667, 72], [65, 107, 143.333, 72], [65, 199, 215, 72], [65, 291, 286.667, 72], [65, 383, 358.333, 72]]));
    test("should do nothing if bars are already smaller than the maxBarSize", async ({ page }) => expectBars(page, "under the most", [[14.8, 413.333, 78, 81.667], [112.8, 331.667, 78, 163.333], [210.8, 250, 78, 245], [308.8, 168.333, 78, 326.667], [406.8, 86.667, 78, 408.333]]));
    test("should change all bars width when bars are larger than the maxBarSize", async ({ page }) => expectBars(page, "over the most", [[15.3, 413.333, 77, 81.667], [113.3, 331.667, 77, 163.333], [211.3, 250, 77, 245], [309.3, 168.333, 77, 326.667], [407.3, 86.667, 77, 408.333]]));
    test("should do nothing if barSize is set", async ({ page }) => expectBars(page, "size over most", [[13, 413.333, 82, 81.667], [111, 331.667, 82, 163.333], [209, 250, 82, 245], [307, 168.333, 82, 326.667], [405, 86.667, 82, 408.333]]));
    test("should do nothing in vertical chart if all bars are smaller than the maxBarSize", async ({ page }) => expectBars(page, "upright under the most", [[65, 14.2, 71.667, 73], [65, 106.2, 143.333, 73], [65, 198.2, 215, 73], [65, 290.2, 286.667, 73], [65, 382.2, 358.333, 73]]));
    test("should change all bars height in vertical chart if all bars are larger than the maxBarSize", async ({ page }) => expectBars(page, "upright over the most", [[65, 14.7, 71.667, 72], [65, 106.7, 143.333, 72], [65, 198.7, 215, 72], [65, 290.7, 286.667, 72], [65, 382.7, 358.333, 72]]));
    test("should do nothing if barSize is set in vertical chart", async ({ page }) => expectBars(page, "upright size over most", [[65, 11, 71.667, 79], [65, 103, 143.333, 79], [65, 195, 215, 79], [65, 287, 286.667, 79], [65, 379, 358.333, 79]]));
    test("Don't render any rectangle when data is empty", async ({ page }) => expectBars(page, "no data", []));
  });

  test.describe("bars", () => {
    test.beforeEach(({ visit }) => visit("chart-geometry/Bars"));

    test("renders simple BarChart", async ({ page }) => expectBars(page, "simple", [[7.25, 5, 18, 40], [29.75, 15, 18, 30], [52.25, 15, 18, 30], [74.75, 25, 18, 20]]));
    test("Renders BarChart with two Bars", async ({ page }) => expectBars(page, "two", [[7.25, 43.4, 7, 1.6], [29.75, 43.8, 7, 1.2], [52.25, 43.8, 7, 1.2], [74.75, 44.2, 7, 0.8], [18.25, 35.4, 7, 9.6], [40.75, 26.732, 7, 18.268], [63.25, 39.408, 7, 5.592], [85.75, 5.8, 7, 39.2]]));
    test("Renders 8 bars in a vertical BarChart", async ({ page }) => expectBars(page, "upright", [[65, 5.25, 1.2, 1], [65, 7.75, 0.9, 1], [65, 10.25, 0.9, 1], [65, 12.75, 0.6, 1], [65, 6.25, 7.2, 1], [65, 8.75, 13.701, 1], [65, 11.25, 4.194, 1], [65, 13.75, 29.4, 1]]));
    test("Renders 8 bars in a stacked BarChart", async ({ page }) => expectBars(page, "stacked", [[65.75, 43.4, 6, 1.6], [73.25, 43.8, 6, 1.2], [80.75, 43.8, 6, 1.2], [88.25, 44.2, 6, 0.8], [65.75, 33.8, 6, 9.6], [73.25, 25.532, 6, 18.268], [80.75, 38.208, 6, 5.592], [88.25, 5, 6, 39.2]]));
    test("should render bars when stackId is a number", async ({ page }) => expectBars(page, "stacked by number", [[65.75, 43.4, 6, 1.6], [73.25, 43.8, 6, 1.2], [80.75, 43.8, 6, 1.2], [88.25, 44.2, 6, 0.8], [65.75, 33.8, 6, 9.6], [73.25, 25.532, 6, 18.268], [80.75, 38.208, 6, 5.592], [88.25, 5, 6, 39.2]]));
    test("renders bars of default size if barSize is not set in categorical XAxis", async ({ page }) => expectBars(page, "usual size", [[14, 5, 72, 10]]));
    test("renders a smaller bar if maxBarSize is set with categorical XAxis", async ({ page }) => expectBars(page, "most", [[30, 5, 40, 10]]));
    test("if graphical item barSize is larger than maxBarSize then the barSize should win", async ({ page }) => expectBars(page, "size over most", [[20, 5, 60, 10]]));
    test("if chart root barSize is larger than maxBarSize then the barSize should win", async ({ page }) => expectBars(page, "root size over most", [[20, 5, 60, 10]]));
    test("should render bars grouped in a category if they share the same xAxis tick", async ({ page }) => expectBars(page, "grouped", [[17.25, 254.6, 47, 10.4], [139.75, 257.2, 47, 7.8], [262.25, 257.2, 47, 7.8], [384.75, 259.8, 47, 5.2], [68.25, 202.6, 47, 62.4], [190.75, 146.258, 47, 118.742], [313.25, 228.652, 47, 36.348], [435.75, 10.2, 47, 254.8]]));
    test("renders chart when wrapped in a custom component", async ({ page }) => expectBars(page, "levels", [[75.75, 5, 86, 260], [183.25, 70, 86, 195], [290.75, 70, 86, 195], [398.25, 135, 86, 130]]));
    test("renders one bar with a width for each data entry", async ({ page }) => expectBars(page, "own width", [[9.5, 10, 36, 5], [54.5, 5, 36, 10]]));
    test("renders one bar with a width for each data entry where two entries have duplicate XAxis coordinate", async ({ page }) => expectBars(page, "own width twice", [[9.5, 10, 36, 5], [54.5, 5, 36, 10]]));
    test("a bar takes the size of the chart", async ({ page }) => expectBars(page, "root size", [[40, 5, 20, 10]]));
    test("prefers child item barSize if both child and global barSize are set", async ({ page }) => expectBars(page, "size over root size", [[30, 5, 40, 10]]));
    test("Don't renders any bars when no Bar item is added", async ({ page }) => expectBars(page, "none", []));
    test("Renders 4 bars in a stacked BarChart which only have one Bar", async ({ page }) => expect(await rectsOf(page, "stack of one")).toHaveLength(4));
    test("Renders a chart with less width than left, right margin and less height than top, bottom margin", async ({ page }) => {
      for (const [, , width, height] of await rectsOf(page, "no room")) expect(width * height).toBe(0);
    });
    test("should render only non-zero rectangles as DOM elements", async ({ page }) => {
      const box = page.getByTestId("zeros");
      await expect(box.locator(".recharts-rectangle")).toHaveCount(2);
      await expect(box.locator(".recharts-bar-rectangle")).toHaveCount(2);
    });
    test("should not filter out zero-height bars that have a custom shape (BoxPlot use case)", async ({ page }) => {
      const markers = await rectsOf(page, "zeros with a shape", ".marker");
      expect(markers).toHaveLength(2);
      const boxes = await rectsOf(page, "zeros with a shape", ".recharts-rectangle");
      expect(boxes).toHaveLength(4);
      markers.forEach(([x, y, width], at) => near([x, y, width], [boxes[at]![0], boxes[at]![1], boxes[at]![2]]));
    });
    test("a bar below zero hangs from the line of zero, with its corners turned and the look of its cell", async ({ page }) => {
      await expectBars(page, "negative", [[14.667, 52.5, 77, 95], [111.333, 147.5, 77, 47.5], [208, 76.25, 77, 71.25]]);
      const shapes = await page.getByTestId("negative").locator(".recharts-rectangle").evaluateAll((all) => all.map((one) => [getComputedStyle(one).fill, getComputedStyle(one).clipPath]));
      expect(shapes.map(([fill]) => fill)).toEqual(["rgb(1, 2, 3)", "rgb(4, 5, 6)", "rgb(0, 0, 0)"]);
      expect(shapes[0]![1]).toContain("8px 6px 4px 2px");
      expect(shapes[1]![1]).toContain("2px 4px 6px 8px");
    });
  });

  test.describe("CartesianGrid", () => {
    test.beforeEach(({ visit }) => visit("chart-geometry/Grids"));

    const lines = async (page: Page, id: string, way: "horizontal" | "vertical") => (await rectsOf(page, id, `.recharts-cartesian-grid-${way} line`)).map(([x, y]) => (way === "vertical" ? x : y)).sort((a, b) => a - b);
    const expectLines = async (page: Page, id: string, rows: number[], columns: number[]) => {
      near(await lines(page, id, "horizontal"), rows);
      near(await lines(page, id, "vertical"), columns);
    };
    const levels = [5, 127.5, 250, 372.5, 495];
    const days = [5, 86.667, 168.333, 250, 331.667, 413.333, 495];

    test("renders 2 grid lines in an empty chart", async ({ page }) => expectLines(page, "empty", [5, 495], [5, 495]));
    test("a chart of zeros alone has all of its grid lines", async ({ page }) => expectLines(page, "only zeros", levels, []));
    test("a chart whose rows hold no value has the outer lines alone", async ({ page }) => expectLines(page, "no values", [5, 495], []));
    test("renders more grid lines when the chart has data", async ({ page }) => expectLines(page, "lines", levels, days));
    test("renders as many grid lines as the axis has ticks", async ({ page }) => expectLines(page, "as many as ticks", [5, 97, 189, 281, 373, 465], [65, 136.667, 208.333, 280, 351.667, 423.333, 495]));
    test("should not render any lines if horizontal=false", async ({ page }) => expectLines(page, "no rows", [], days));
    test("should not render any lines if vertical=false", async ({ page }) => expectLines(page, "no columns", levels, []));
    test("a chart with bars across", async ({ page }) => expectLines(page, "upright", [5, 40, 110, 180, 250, 320, 390, 460, 495], levels));
    test("lines have the size of the plot", async ({ page }) => {
      for (const [x, , width] of await rectsOf(page, "lines", ".recharts-cartesian-grid-horizontal line")) near([x, width], [5, 490]);
      for (const [, y, , height] of await rectsOf(page, "lines", ".recharts-cartesian-grid-vertical line")) near([y, height], [5, 490]);
    });
    test("Don't render any lines without room", async ({ page }) => {
      for (const [, , width, height] of await rectsOf(page, "no room", ".recharts-cartesian-grid line")) expect(width + height).toBe(0);
    });
  });

  test.describe("curves", () => {
    test.beforeEach(({ visit }) => visit("chart-geometry/Curves"));

    const AREA = ".recharts-area-curve";
    const LINE = ".recharts-line-curve";

    test("Renders 2 path in simple AreaChart", async ({ page }) => {
      await expect(page.getByTestId("area").locator(".recharts-area-area")).toHaveCount(1);
      await expectCurves(page, "area", AREA, ["M5,5C11,10,17,15,23,15C29,15,35,15,41,15C47,15,53,25,59,25C65,25,71,17.2,77,17.2C83,17.2,89,21.65,95,26.1"]);
    });

    test("Renders 1 dot when data only have one element", async ({ page }) => {
      const [dot, ...more] = await rectsOf(page, "one point", ".recharts-line-dot");
      expect(more).toEqual([]);
      near([dot![0] + dot![2] / 2, dot![1] + dot![3] / 2], [50, 5]);
      for (const { commands } of await pathsOf(page, "one point", "path")) expect(commands).toMatch(/^ML?Z?$/);
      for (const [, , width] of await rectsOf(page, "one point", "path")) expect(width).toBeLessThanOrEqual(1);
    });

    test("Renders no path when dataKey does not match the source data", async ({ page }) => {
      for (const { commands } of await pathsOf(page, "missing key", "path")) expect(commands).toBe("");
      expect(await rectsOf(page, "missing key", ".recharts-line-dot")).toEqual([]);
    });

    test("Renders 4 path in a stacked AreaChart", async ({ page }) => {
      await expect(page.getByTestId("stacked").locator(".recharts-area-area")).toHaveCount(2);
      await expectCurves(page, "stacked", AREA, [
        "M5,43.4C11,43.6,17,43.8,23,43.8C29,43.8,35,43.8,41,43.8C47,43.8,53,44.2,59,44.2C65,44.2,71,43.888,77,43.888C83,43.888,89,44.066,95,44.244",
        "M5,33.8C11,29.666,17,25.532,23,25.532C29,25.532,35,38.208,41,38.208C47,38.208,53,5,59,5C65,5,71,28.256,77,28.256C83,28.256,89,26.65,95,25.044",
      ]);
    });

    test("renders a stacked chart when stackId is a number", async ({ page }) =>
      expectCurves(page, "stacked by number", AREA, ["M5,312.821L86.667,312.821L168.333,274.1L250,200.418L331.667,188.857L413.333,183.286L495,200", "M5,201.393L86.667,201.393L168.333,139.411L250,47.482L331.667,21.714L413.333,28.957L495,105.286"]));

    test("renders a stacked percentage chart", async ({ page }) => {
      await expectTicks(page, "percentage", "x", ["A", "B", "C", "D", "E", "F", "G"].map((name, at): Tick => [`Page ${name}`, 80 + 65 * at]));
      await expectTicks(page, "percentage", "y", [["0%", 350], ["25%", 265], ["50%", 180], ["75%", 95], ["100%", 10]]);
      const rows = [[590, 800, 1400], [590, 800, 1400], [868, 967, 1506], [1397, 1098, 989], [1480, 1200, 1228], [1520, 1108, 1100], [1400, 680, 1700]];
      const level = (many: number) => rows.map((row, at) => [80 + 65 * at, 350 - (340 * row.slice(0, many).reduce((sum, value) => sum + value, 0)) / row.reduce((sum, value) => sum + value, 0)]).join("L");
      await expectCurves(page, "percentage", AREA, [`M${level(1)}`, `M${level(2)}`, `M${level(3)}`]);
    });

    test("Render 1 line in simple LineChart", async ({ page }) => {
      const line = page.getByTestId("line").locator(LINE);
      await expect(line).toHaveCount(1);
      await expect(line).toHaveAttribute("stroke", "#ff7300");
      await expect(line).toHaveAttribute("stroke-width", "1");
      await expect(line).toHaveAttribute("fill", "none");
      await expectCurves(page, "line", LINE, ["M20,20C44,65,68,110,92,110C116,110,140,110,164,110C188,110,212,200,236,200C260,200,284,129.8,308,129.8C332,129.8,356,169.85,380,209.9"]);
    });

    const drawn = {
      linear: "M80,350L140,267.5L200,267.5L260,185L320,102.5L380,20",
      natural: "M80,350C100,313.158,120,276.316,140,267.5C160,258.684,180,277.895,200,267.5C220,257.105,240,217.105,260,185C280,152.895,300,128.684,320,102.5C340,76.316,360,48.158,380,20",
      monotone: "M80,350C100,308.75,120,267.5,140,267.5C160,267.5,180,267.5,200,267.5C220,267.5,240,212.5,260,185C280,157.5,300,130,320,102.5C340,75,360,47.5,380,20",
      step: "M80,350L110,350L110,267.5L170,267.5L170,267.5L230,267.5L230,185L290,185L290,102.5L350,102.5L350,20L380,20",
    };
    for (const [kind, d] of Object.entries(drawn)) test(`draws the curve of type=${kind}`, async ({ page }) => expectCurves(page, kind, LINE, [d]));

    test("Render two paths when connectNulls is false", async ({ page }) => {
      const [line] = await pathsOf(page, "broken", LINE);
      expect(line!.commands.match(/M/g)).toHaveLength(2);
      expect(await rectsOf(page, "broken", ".recharts-line-dot")).toHaveLength(5);
    });

    test("Renders 1 dot no line when the length of data is 1", async ({ page }) => {
      expect(await rectsOf(page, "one point of a line", ".recharts-line-dot")).toHaveLength(1);
      for (const { commands } of await pathsOf(page, "one point of a line", "path")) expect(commands).toBe("M");
    });

    const places = [[20, 20], [92, 110], [164, 110], [236, 200], [308, 129.8], [380, 209.9]];

    test("Renders 6 labels when label = true", async ({ page }) => {
      const labels = page.getByTestId("labels").locator(".recharts-label");
      await expect(labels).toHaveText(["400", "300", "300", "200", "278", "189"]);
      for (const label of await labels.all()) {
        await expect(label).toHaveAttribute("text-anchor", "middle");
        await expect(label).toHaveAttribute("fill", "#808080");
      }
      (await rectsOf(page, "labels", ".recharts-label")).forEach(([x, y, width, height], at) => {
        expect(Math.abs(x + width / 2 - places[at]![0]!)).toBeLessThan(0.5);
        expect(Math.abs(y + height / 2 - places[at]![1]!)).toBeLessThan(2);
      });
    });

    test("Renders 6 dots when dot = true", async ({ page }) => {
      const dots = await rectsOf(page, "line", ".recharts-line-dot");
      expect(dots).toHaveLength(6);
      dots.forEach(([x, y, width, height], at) => near([x + width / 2, y + height / 2], places[at]!));
    });

    test("Renders 6 dots when dot is a function", async ({ page }) => {
      const dots = await rectsOf(page, "own dots", ".own-dot");
      expect(dots).toHaveLength(6);
      dots.forEach(([x, y, width, height], at) => near([x + width / 2, y + height / 2, width], [...places[at]!, 2 * at + 8]));
      await expect(page.getByTestId("own dots").locator(".recharts-line-dot")).toHaveCount(0);
    });

    test("no dots when dot is false", async ({ page }) => expect(await rectsOf(page, "no dots", ".recharts-line-dot")).toEqual([]));

    test("a reference dot stands on its row and value", async ({ page }) => {
      const [[x, y, width, height]] = (await rectsOf(page, "reference", ".recharts-reference-dot-dot")) as [Rect];
      near([x + width / 2, y + height / 2, width], [236, 290, 16]);
    });
  });
});
