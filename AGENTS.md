# StatoSphere UI: house rules

shadcn/ui for StatoSphere: the same components, looks and names, as HTML and CSS with a small script only where the platform is not enough. Binding for every change here.

## Rules

1. No comments in code. What needs explaining goes in `docs/`.
2. No emoji. No AI attribution in commits, pull requests or files.
3. StatoSphere is a package like any other: learn it with `npx statosphere guide` and its topics. When it refuses what it should accept, writes something wrong or lacks something, do not work around it. Write `docs/upstream/<slug>.md` and go on with something else.
4. Every component is smaller than shadcn's, alone and all together. The bench decides.
5. Every test case of shadcn and of the libraries behind it has an entry in `parity/tests`. Never loosen a test to pass.
6. Every part, prop, variant, style and example of the reference is in the ledger. What is left out is in `parity/exclusions.json` with a reason.
7. Generated files are not edited: `packages/ui/src/icons`, `packages/ui/src/styles/style-*.css`, `theme.css`, `parity/ledger.json`.
8. The branch is `master`. Commit small.

## Where things are

| Path | Holds |
| --- | --- |
| `docs/conventions.md` | How a component is written. Read it before you write one |
| `docs/plan.md`, `docs/exclusions/`, `docs/tests.md`, `docs/parallel.md`, `docs/release.md` | What is built, what is not, how tests are ported, how several work at once, how the packages and the website are published |
| `packages/ui` | `@statosphere/ui`: components, behaviours, icons, styles. Browser tests in `test/` |
| `packages/cli`, `packages/helpers` | The command line and the helpers |
| `apps/www` | The website, with the examples |
| `bench` | Sizes against shadcn's |
| `parity` | The ledger, the test ledger and the pictures |
| `.reference` | Checkouts of shadcn/ui and its libraries, at the commits in `docs/reference.json`. Not committed |

## Commands

| Command | Does |
| --- | --- |
| `npm run check`, `npm run build` | Types and the website |
| `npm run test:browser -- dialog` | Builds the cases and runs the browser tests of one component. `ENGINES=chromium,firefox,webkit` for all three |
| `npm run test:styles` | Builds a page per example, and tests that the styles of what it imports are all it needs |
| `npm run bench`, `npm run test:bench` | Sizes, and the test that ours are smaller |
| `npm run pictures -- button-demo` | An example beside shadcn's, with the differences of the accessibility tree |
| `npm run parity -- ui/dialog` | What of the reference is still missing |
| `npm run parity:tests -- dialog` | Which test cases are still open |
| `npm run icons`, `styles`, `themes`, `ledger` | Generate again from the reference |
