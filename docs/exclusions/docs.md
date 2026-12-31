# Documentation pages that are left out

Every page of shadcn's `content/docs` is here at its own address, except these.

| Page | Why |
| --- | --- |
| `directory`, `registry/registry-index`, `registry/health` | The registry directory is out of the port. The other two are about being listed and measured in it |
| `components/chart` | `docs/exclusions/charts.md` |
| `react-19` | A note on installing React 19 |
| `registry/open-in-v0` | v0 opens React components |
| `installation/vite`, `react-router`, `remix`, `gatsby`, `tanstack`, `tanstack-router` | Guides for React apps. What this port gives such an app is a folder of static files. `installation/next`, `laravel` and `astro` show that for an app that renders, one that is not JavaScript and one that is static. `installation/index` sends the others to shadcn/ui |
| `dark-mode/next`, `vite`, `astro`, `remix`, `tanstack-start` | Each writes the same script and toggle for another framework. There is one way here, and it is `dark-mode` itself |
| `rtl/next`, `vite`, `start` | The same: their steps are in `rtl` |
| `forms/next`, `react-hook-form`, `tanstack-form`, `formisch` | React libraries. `forms/native-validation`, `forms/state` and `forms/schema-validation` cover what they are used for, and `forms` says where each part went |
| `ai-elements/*`, `helpers/*`, `react/*`, `components/attachment`, `bubble`, `marker`, `message`, `message-scroller`, `questionnaire`, `trace` | `docs/exclusions/chat.md` |
| `components/radix/*`, `components/aria/*` | One base. Their addresses lead to the page of the component |
| `components/form` | A page that only points elsewhere. It is a redirect to `forms` |

## Sections

| Section | Why |
| --- | --- |
| Changelog: the entries of shadcn/ui | They are the history of another product. The changelog here has the releases of this port and one link to theirs |
| `figma`: the lists Free and Paid | Kits made for shadcn/ui, most of them with React code. The page links to the list that shadcn/ui keeps |
| `cli`: `migrate cn` and `migrate radix` | They move a React project from one npm package to another. This port never had the old ones |
| `registry/getting-started`: the template project, the rewrite for Next.js, the registry index | The template and the index are for React registries. The example for a server stays |
| `rtl`: Open in v0, Supported Styles | v0 as above. Every style here has RTL support |
| Right-to-left examples: shadcn's third language, and the language menu of `/examples/rtl/` | The site shows its right-to-left examples in Arabic only |
| `utils/shimmer`: With Marker | Marker belongs to chat. The section shows the same with a Spinner |
| `calendar`, `sidebar`: RTL Support; `resizable`: v4; `drawer`: Migrating from Vaul | How to update a copy from before a change that this port always had |
