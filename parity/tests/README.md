# Test ledger

Every test case behind shadcn's components, and what became of it here. The rules are in `docs/tests.md`.

## Porting a component

```sh
npm run parity:tests -- dialog
npm run parity:tests -- set dialog --match "closes the dialog when pressing Escape" --ported "packages/ui/test/dialog.test.ts > dialog > closes on Escape"
npm run parity:tests -- set dialog --match "prop: disablePointerDismissal" --excluded "DialogContent has no such option and passes it nowhere."
npm run parity:tests -- check dialog --claims
```

1. The first command prints the open cases of a component, the entry file that holds each and the source file under `.reference`. `overlays`, `shared` and `composition` hold the cases of what several components stand on.
2. Fill in an entry in its file, or with `set`, which takes a regular expression for the name (`--match`) and one for the source file (`--file`). `--dry` shows what it would change.
3. Run the tests, then `check`. `--claims` leaves open entries out of the verdict.

`npm run parity:tests` alone prints the totals. `-- --help` prints everything.

## Entries

`<source>/<file>.json` belongs to one test file of a source. Its `cases` give for each name one of:

| Entry | Means |
| --- | --- |
| `"open"`, or `{ "open": "docs/upstream/<slug>.md" }` | Nobody has done it, or a fault of StatoSphere stands in the way. Never done |
| `{ "ported": "<file> > <describe> > <test>" }` | Our test does what the original does and asserts as much |
| `{ "covered": "<file> > <test>" }` | A test of ours with another shape asserts at least as much |
| `{ "excluded": "<reason>" }` | What it tests cannot exist here |

`ported` and `covered` also take a list of tests, and a `difference` that says why another behaviour is no loss for a user.

A file whose `cases` is a list has one `standing` for all of them, from `src/sources.ts`: what shadcn does not use of a library is excluded there with the reason. The cases of Recharts were sorted by a script, by the elements and props that a test uses, so look at the test again before you rely on a reason. `types` stands for a file that only asserts types.

## Names

A name is the path of `describe` and test, joined with ` > `, with white space collapsed. Tables, loops and suites that a file calls are written out, one case each. `(2)` is the second case of the same name in a file. A part that only running the source could tell stays as `${…}`: such an entry stands for all of its cases.

## Results

`check` believes a result, not a promise. The reporters write one file per test file to `test-results/parity/`, with a hash of the test file, so a result from before an edit does not count. Skipped, `todo`, flaky and expected failures do not count either.

```sh
node --test --test-reporter=spec --test-reporter-destination=stdout --test-reporter=./parity/tests/reporters/node.ts --test-reporter-destination=stderr
npx playwright test --reporter=list,./parity/tests/reporters/playwright.ts
```

`check` without a component also compares the entries with `.reference`, and fails for a case that has no entry.

## A new commit of a source

`npm run parity:tests -- sync` lists the cases again and keeps what is filled in. It names what is gone, and what its parser cannot follow.
