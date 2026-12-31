# Publishing

Two packages go to npm: `@statosphere/ui` and `@statosphere/ui-cli`, with the same version. `statosphere` comes first, because both ask for it. Every command runs in the root of the repository, on a clean tree, and the next one only when it ended well.

## 1. The lock file

```sh
npm view statosphere version
npm install --package-lock-only
grep -A3 '"node_modules/statosphere": {' package-lock.json
git commit -m "chore: lock statosphere" package-lock.json
```

When the second command changes nothing, there is nothing to commit. The first line has to give the version that `NEEDED_STATOSPHERE` in `packages/cli/src/registry/constants.ts` names. The entry in the lock file has to have it too, with an address at `registry.npmjs.org`: a path to a tarball does not belong there.

## 2. The checks

```sh
npm ci
npm run check
npm run build
npm run test:unit
npm run check -w @statosphere/ui-cli
npm run lint -w @statosphere/ui-cli
npm test -w @statosphere/ui-cli
npm run test:cli -w @statosphere/ui-cli
```

Then push, and wait for the CI of that commit: it runs the browser tests in three engines. `test:cli` needs `pnpm`, and no `package.json` with another `packageManager` in a folder above.

## 3. What goes out

```sh
npm publish --dry-run -w @statosphere/ui
npm publish --dry-run -w @statosphere/ui-cli
```

Both lists have `LICENSE`, `README.md` and `THIRD-PARTY-LICENSES.txt` (in `dist` for the CLI), and no tests. The access is public.

## 4. Publish

```sh
npm publish -w @statosphere/ui
npm publish -w @statosphere/ui-cli
```

A version cannot be published twice, and one that was taken back cannot be used again. A mistake is mended with the next number.

## 5. Try it from npm

In a new folder outside the repository:

```sh
npx create-stato-site@latest try --style tailwind --starter static --no-tests --pm npm --yes
cd try
npm install statosphere@latest @statosphere/ui@latest
```

Set up the CSS and the class, and put in the page, as in `packages/ui/README.md`. Then `npm run check` and `npm run build`.

The CLI needs its registry. While `https://ui.statosphere.dev/r` does not answer, serve one from the repository:

```sh
npm run registry -w @statosphere/ui-cli
python3 -m http.server 3000 --directory .tmp
```

and use it in another new folder:

```sh
export REGISTRY_URL=http://localhost:3000/r
npx @statosphere/ui-cli@latest init --name site --preset nova --no-monorepo --yes
cd site
npx @statosphere/ui-cli@latest add dialog select sonner --yes
npm run check
npm run build
```

Until the website is there, `init`, `add`, `apply`, `search`, `view` and `docs` work for nobody who has not set `REGISTRY_URL`. They say so and point to `@statosphere/ui`.

## 6. The next version

```sh
npm version <version> --no-git-tag-version -w @statosphere/ui -w @statosphere/ui-cli
```

Then the changelog in `apps/www/content/docs/changelog`. When a newer StatoSphere is needed: `NEEDED_STATOSPHERE`, the peer of `packages/ui`, `apps/www`, the templates and the fixtures of the CLI tests.
