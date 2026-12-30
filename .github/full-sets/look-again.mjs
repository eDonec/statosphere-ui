import { readFileSync, writeFileSync } from "node:fs";
const file = "packages/ui/test/browser/carousel.test.ts";
const text = readFileSync(file, "utf8");
const from = "  await drag(page, 0, -90);\n  await expectSlide(page, 3);\n";
if (text.split(from).length !== 2) throw new Error("the lines to patch are not there once");
const look = `  await drag(page, 0, -90);
  try {
    await expectSlide(page, 3);
  } catch (error) {
    const said = await content(page).evaluate(async (view) => {
      const moved = view.firstElementChild as HTMLElement;
      const before = moved.style.transform;
      let frames = 0;
      let on = true;
      const count = () => { if (on) { frames++; requestAnimationFrame(count); } };
      requestAnimationFrame(count);
      await new Promise((done) => setTimeout(done, 1000));
      on = false;
      return before + " -> " + moved.style.transform + ", " + frames + " frames in 1 s, " + document.visibilityState;
    });
    console.log("LOOK stopped at " + said);
    throw error;
  }
  console.log("LOOK right");
`;
writeFileSync(file, text.replace(from, look));
