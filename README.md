# StatoSphere UI

A port of [shadcn/ui](https://ui.shadcn.com) to [StatoSphere](https://www.statosphere.dev): the same components, looks and behaviour, compiled to plain HTML and as little script as each one needs. No React.

There are two ways to use it, and they can stand side by side.

- [`@statosphere/ui`](packages/ui/README.md) is an npm package: install it and import a component.
- [`@statosphere/ui-cli`](packages/cli/README.md) is shadcn's command line tool, ported: it starts a site and copies components into it as files you own.

```sh
npm install @statosphere/ui
npx @statosphere/ui-cli init
```

## Size

For every component we measure, our example page loads less script than shadcn/ui's, less script and CSS together, and less in total. React is not even counted in the first two. A test fails when one of ours is no longer smaller. Our CSS alone and our HTML alone are larger in total. [The benchmark](bench/README.md) says how sizes and speed are measured, and how to run it yourself; the figures are in [`bench/results.json`](bench/results.json).

## Browsers

The components need Chrome or Edge 135, Firefox 147, or Safari 26.2. An optional script of 0.7 kB makes the dialogs work in older ones: see [`docs/browser-support.md`](docs/browser-support.md).

## In this repository

| Path | Holds |
| --- | --- |
| `packages/ui` | The components, behaviours, icons and styles |
| `packages/cli` | The command line tool and the registry builder |
| `apps/www` | The website: documentation, examples, blocks and the registry |
| `bench` | Sizes and speed against shadcn's |
| `parity` | What of shadcn/ui is ported, and every test case of it and of the libraries behind it |
| `docs` | How a component is written, how tests are ported, and what is left out and why |

```sh
npm ci
npm run check
npm run build
npm run test:browser -- dialog
```

It needs Node 22.18 or later. `AGENTS.md` lists the other commands and the rules of the house.

## Credit

The design, the component anatomy, the styles and most of the documentation are the work of [shadcn](https://twitter.com/shadcn) and the contributors of shadcn/ui, used under the MIT licence. This is an independent port. It is not affiliated with or endorsed by them.

The code is under the MIT licence, copyright eDonec and the authors named in [`LICENSE`](LICENSE). The icons keep the licences of their sets, in [`packages/ui/THIRD-PARTY-LICENSES.txt`](packages/ui/THIRD-PARTY-LICENSES.txt).
