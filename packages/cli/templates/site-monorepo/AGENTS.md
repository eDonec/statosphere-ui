This is a StatoSphere site: JSX and TypeScript compiled to HTML, not React.
Run `npx statosphere guide` before you write code, and `npx statosphere guide <topic or code>` for a topic it lists or an error you get. That and the types are the whole documentation; the dist folder of the package is the compiler and explains nothing more.
After each edit run `pnpm check`.
The components in `packages/ui/src/components` come from StatoSphere UI and belong to this repository: change them as you like. `npx @statosphere/ui-cli@latest add <name> -c apps/web` adds one, `npx @statosphere/ui-cli@latest docs <name>` prints where its documentation is.
