# Porting the tests

Every test scenario behind shadcn's components is ported, so that no edge case is lost. This is part of "done".

## Sources

| Source | Where | Covers |
| --- | --- | --- |
| shadcn's own tests | `.reference/ui`: 157 files | CLI, registry, presets, create page, calendar and config |
| The libraries its components are made of | `.reference/libs`: `base-ui`, `cmdk`, `sonner`, `vaul`, `input-otp`, `resizable`, `embla`, `day-picker`, `recharts`, `dnd-kit` | Keyboard, focus, ARIA, forms, dismissal, nesting, RTL and touch of the components. shadcn has no tests of its own for these |

Repositories and commits are in `docs/reference.json`. The checkouts are not committed.

## Rules

1. Read the source's tests of a component before you design it. They are the list of its edge cases.
2. Each case is an entry in `parity/tests/<source>/<file>.json` with the name of the original and one of: `ported`, with the file and name of our test; `covered`, by a named test of ours that asserts at least as much; `excluded`, with a reason.
3. A case is excluded only when what it tests cannot exist here: a React mechanism such as `ref` forwarding, StrictMode, hydration or re-render counts, or an option that shadcn's component does not expose and passes nowhere. "Hard", "flaky" and "the framework cannot" are not reasons. The last goes to `docs/upstream/`, and the case stays open.
4. The assertion keeps the strength of the original. Never loosen a test to pass: no weaker matcher, wider tolerance, longer timeout, removed step, `skip`, `todo` or changed expectation. When ours differs on purpose, the entry says why the difference is no loss for a user, and the test asserts the new behaviour just as exactly.
5. A failing port stays red and is reported until the component is fixed. One that waits for a report on StatoSphere is on the list `docs/upstream/waiting.json`, under the file name of that report. It still runs in full and counts as failed in the ledger. The run ends green only when exactly the tests of the list fail: one that passes has to leave the list. A failure of our own never goes on it.
6. Behaviour runs in a real browser against built pages. Logic runs in `node:test`.
7. A check fails when a case of a source has no entry, when a named test does not exist, and when a named test did not run and pass.

How to list, fill in and check the entries: `parity/tests/README.md`.

## The props of shadcn

`npm run parity:props` reads the Base UI pages of shadcn's docs, its form pages, examples and blocks, and looks for each prop in the types of our parts. `parity/props.json` names the ones that we do not take: `waits` with the report or branch that brings it, `never` with the reason. The command fails for a prop that stands in neither, and for a name that our part takes now. A prop that shadcn passes on but never uses may stand there too.

It shows that a prop is declared, not that it works. Attributes of HTML are left out, and so are props that Base UI has but shadcn never uses, such as `value` of Accordion.
