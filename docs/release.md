# Publishing

Two packages go to npm: `@statosphere/ui` and `@statosphere/ui-cli`, with the same version. A version is released from a tag, by `.github/workflows/release.yml`, which also puts the website on https://ui.statosphere.dev. Nobody publishes from their own machine.

`statosphere` comes first, because both ask for it.

## 1. The version

```sh
npm version <version> --no-git-tag-version -w @statosphere/ui -w @statosphere/ui-cli
```

Then the changelog in `apps/www/content/docs/changelog`. When a newer StatoSphere is needed: `NEEDED_STATOSPHERE`, the peer of `packages/ui`, `apps/www`, the templates and the fixtures of the CLI tests.

## 2. The lock file

```sh
npm view statosphere version
npm install --package-lock-only
grep -A3 '"node_modules/statosphere": {' package-lock.json
git commit -m "chore: lock statosphere" package-lock.json
```

When the second command changes nothing, there is nothing to commit. The first line has to give the version that `NEEDED_STATOSPHERE` in `packages/cli/src/registry/constants.ts` names. The entry in the lock file has to have it too, with an address at `registry.npmjs.org`: a path to a tarball does not belong there.

## 3. The checks

```sh
npm ci
npm run check
npm run build
npm run test:unit
npm run test:styles
npm run check -w @statosphere/ui-cli
npm run lint -w @statosphere/ui-cli
npm test -w @statosphere/ui-cli
npm run test:cli -w @statosphere/ui-cli
npx playwright install chromium
npm run test:look -w @statosphere/ui-cli
```

`test:cli` needs `pnpm`, and no `package.json` with another `packageManager` in a folder above.

```sh
npm publish --dry-run -w @statosphere/ui
npm publish --dry-run -w @statosphere/ui-cli
```

Both lists have `LICENSE`, `README.md` and `THIRD-PARTY-LICENSES.txt` (in `dist` for the CLI), and no tests.

## 4. The tag

Merge the pull request, then tag the commit on `master`:

```sh
git checkout master && git pull
git tag v<version>
git push origin v<version>
```

Approve the job `publish` when GitHub asks for a review of the deployment to `npm`. The workflow stops at the first job that fails:

| Job | Does |
| --- | --- |
| `verify` | Everything the CI runs, on the tagged commit |
| `publish` | Stops for a commit that is not on `master` and for a tag that is not the version of both packages. Publishes both with provenance. A version that npm has already is not published again |
| `website` | Builds `apps/www`, with the registry in `/r`, and deploys it to Cloudflare |
| `smoke` | Waits up to ten minutes for each package to appear on npm, then reads a component from the live registry with the new CLI |
| `announce` | Makes the GitHub release |

A version cannot be published twice, and one that was taken back cannot be used again. A mistake is mended with the next number. When a job fails for a reason outside the code, run the failed jobs again.

## 5. Try it from npm

In a new folder outside the repository:

```sh
npx @statosphere/ui-cli@latest init --name site --preset nova --no-monorepo --yes
cd site
npx @statosphere/ui-cli@latest add dialog select sonner --yes
npm run check
npm run build
```

## How npm knows the workflow

Through trusted publishing: npm trusts `release.yml` of `eDonec/statosphere-ui`, run in the environment `npm`, and no token is stored. It is set up once for each package, with an account that has two-factor authentication:

```sh
npm trust github @statosphere/ui --file release.yml --repo eDonec/statosphere-ui --env npm --allow-publish
npm trust github @statosphere/ui-cli --file release.yml --repo eDonec/statosphere-ui --env npm --allow-publish
```

`npm trust list <package>` shows it. Another name for the workflow, the repository or the environment breaks it: remove the old one with `npm trust revoke <package> --id=<trust-id>` and set it up again.

Who may publish is decided by the environment `npm` on GitHub: a required reviewer, and tags `v*` only. Do not add an npm token to the secrets.

## The website

A Worker of Cloudflare with static files and no code, `statosphere-ui`, described in `apps/www/wrangler.jsonc`. `apps/www/public/_headers` has its headers. The one that `--emit headers` writes has a rule for each page, and Cloudflare takes 100.

The environment `website` on GitHub, for tags `v*` only, has the variable `CLOUDFLARE_ACCOUNT_ID` and the secret `CLOUDFLARE_API_TOKEN`. The token is `statosphere-ui-website-deploy` at Cloudflare. It may write Workers of the account, and routes of `statosphere.dev`.

To deploy without a release, with both values in the shell:

```sh
npm run build
npm run deploy -w www
```

To go back to the version before: `npx wrangler rollback` in `apps/www`.
