import { spawn } from "node:child_process"; import { createRequire } from "node:module";
const pw = createRequire(process.argv[2] + "/x.js")("playwright");
for (const [tree, wanted] of [["old", false], ["new", true]]) {
  const s = spawn(process.execPath, ["packages/ui/test/serve.ts", "4777", `sites/${tree}`], { stdio: "inherit" }); await new Promise((r) => setTimeout(r, 1500));
  const b = await pw.chromium.launch();
  for (const kind of ["Plain", "Away", "Side", "Drawn", "Alert"]) for (const story of ["Changes", "Stays"]) {
    const p = await b.newPage({ reducedMotion: "reduce" }); const errors = []; p.on("pageerror", (e) => errors.push(String(e).slice(0, 100)));
    await p.goto(`http://localhost:4777/opening/${kind}${story}/`); await p.waitForTimeout(600);
    const popup = p.getByTestId("content");
    if (story === "Changes") { await p.locator("[data-slot$=-trigger]", { hasText: "Open" }).click(); await p.waitForTimeout(500); }
    const before = await popup.isVisible();
    await popup.locator("[data-slot$=-close],[data-slot$=-cancel]", { hasText: /Shut|Close/ }).last().click(); await p.waitForTimeout(500);
    const after = await popup.isVisible(); const calls = await p.evaluate(() => JSON.stringify(Object.values(globalThis.calls ?? {}).map((all) => all.map((one) => one[0]))));
    console.log("RESULT", b.version(), tree, kind, story, `open ${before} then ${after}`, calls, errors.join(" ; "));
    if (tree === "new" && (!before || after !== (story === "Stays"))) process.exitCode = 1;
    await p.close();
  }
  await b.close(); s.kill(); await new Promise((r) => setTimeout(r, 500));
}
