# Working here beside others

Several agents build this at once. These rules hold for each of them.

- **Read first:** `docs/plan.md`, `docs/conventions.md`, `docs/tests.md`, `docs/exclusions/`, then `npx statosphere guide` and the topics you need. The conventions grow while you work: pull often and follow what is new.
- **Reference:** `C:/Users/nader/Documents/devProjects/statosphere-ui/.reference`, read only: `ui` is shadcn, `libs` the libraries its components are made of, with their tests. It is not in your worktree.
- **Place:** your own git worktree and branch, named in your brief. Run `npm ci` or `npm install` there. Temporary files go in `.tmp/`, which git ignores.
- **Ownership:** change only the paths your brief gives you. For a shared file (root files, `packages/ui/src/lib`, `packages/ui/src/styles`, the conventions, `apps/www` config and root layout) make the smallest change that serves everyone, in a commit of its own, and say so in your report. Do not redesign one.
- **Integrate:** commit small, `git pull --rebase origin master`, `git push origin HEAD:master`. There is no `main`. `master` always builds: run the check and the build before you push.
- **Never use `git stash`:** all worktrees share one stash, and two agents have already taken each other's work. Commit to your own branch instead.
- **Upstream:** what StatoSphere wrongly refuses, gets wrong or lacks goes to `docs/upstream/<slug>.md`: the smallest code, expected, happened, what it blocks. Push it and go on with something else. Never build a way around it. When only blocked work is left, end with a report: you will be resumed with a version that has it.
- **Heavy commands** run through a queue that all agents share, five at a time, in the order of asking: `node C:/Users/nader/Documents/devProjects/statosphere-ui-wt/heavy.mjs "npm run build"`. Heavy is a build of the site, a browser suite, `npm test`, the bench, `npm ci` and `npm install`. It waits for a free slot and hands on the exit code: run it in the background or with a long timeout, never start a second one meanwhile, and test one component in one engine while you work. Stop your servers and browsers when you are done with them.
- **Temporary files** stay in `.tmp/` of your own worktree, scripts, logs and builds alike. A folder that all agents share is not safe: a queued script was replaced there by another of the same name, and the wrong one ran.
- **Done** means: every part, prop and variant, all eight styles, light, dark and RTL; every example of the reference; every test case of its sources with an entry; sizes under shadcn's in the bench; pictures compared with the reference by eye. What the tools for this do not cover yet, finish when they land.
- **Questions:** nobody answers. Decide, and write down what others need to know.
- **Style:** no comments in code, no emoji, no AI attribution anywhere. Keep shadcn's MIT notice where code is taken over nearly as it is. Do not publish to npm.
- **Machine:** it is shared. Use free ports, stop every server and browser you start and only those, and run one build at a time.
- **Report:** at most 300 words: what is done and the command that proves it, what is left, upstream reports by severity, changes to shared files, and what in the StatoSphere docs you could not find and how you found the answer.
