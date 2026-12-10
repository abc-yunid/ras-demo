# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Copilot, Cursor) and humans working in this
repository. `CLAUDE.md` is a symlink to this file. Edit `AGENTS.md`, never the link.

This is intentionally a **thin index**: structure, commands and the always-on rules. Deep
reference lives in the docs under **Deep-Dive Docs**. Load the one that matches the task
instead of reading them all up front.

## Project Overview

RAS Demo is the Retail Access System portal. It is an **Nx 24.1 + Angular 22.2** monorepo
(TypeScript 6.0.3, RxJS 7.8, Vitest, Playwright, Tailwind CSS v4, Angular CDK), seeded from the
official [`nrwl/angular-template`](https://github.com/nrwl/angular-template) with the demo shop
and API removed. It is a client-side SPA (no SSR), zoneless, with standalone components only.
The architecture is feature-first, and Nx libraries act as enforced boundaries.

The workspace holds one app shell (`portal`), one shared UI library (`shared-ui`), design
tokens, boundary rules, and one business domain: `ticketing` (SW-5), in four libraries under
`libs/ticketing/`.

## Essential Commands

### Toolchain

- **Node 24.22.2**, pinned in `.nvmrc` and `engines`. Run `nvm use` first: the global Node may
  be 26, which installs fine but is not the supported runtime.
- **pnpm 12.18.0**, pinned in `package.json` → `packageManager`. Exactly one lockfile
  (`pnpm-lock.yaml`). Never add `package-lock.json`/`yarn.lock`.
- pnpm blocks dependency build scripts by default. The trusted ones are listed under
  `allowBuilds` in `pnpm-workspace.yaml`. A new native dependency that fails with
  `ERR_PNPM_IGNORED_BUILDS` gets an entry there, reviewed. Never bypass it globally.
- Run Nx through pnpm: `pnpm exec nx …` (or the `pnpm <script>` aliases below).

### Development

```bash
pnpm install --frozen-lockfile     # install (CI does exactly this)
pnpm start                         # nx serve portal → http://localhost:4200
pnpm exec nx build portal          # production build → dist/apps/portal/browser
pnpm exec nx graph                 # visual project graph
pnpm exec nx show project portal   # inferred targets for a project
```

### Quality gates (MUST pass before you say a task is done)

```bash
pnpm exec nx run-many -t lint test build typecheck   # all projects
pnpm exec nx affected -t lint test build typecheck   # only what your change touches
pnpm exec nx format:check                            # Prettier (fix: pnpm exec nx format:write)
pnpm exec nx run portal-e2e:e2e                      # Playwright smoke (Chromium)
```

`pnpm exec playwright install chromium` is needed once per machine before e2e. Targets are
**inferred** by Nx plugins (`nx.json` → `plugins`). Check `nx show project <name>`; do not
assume every project has every target.

### Generators (use them; do not hand-roll projects)

```bash
# Always --dry-run first, then re-run without it.
pnpm exec nx g @nx/angular:library libs/<domain>/feature --name=<domain>-feature \
  --importPath=@ras/<domain>/feature --prefix=ras --unitTestRunner=vitest-analog \
  --tags=scope:<domain>,type:feature --dry-run
pnpm exec nx g @nx/angular:component libs/<domain>/ui/src/lib/<name>/<name> --dry-run
pnpm exec nx g @nx/js:library libs/<domain>/domain --name=<domain>-domain \
  --importPath=@ras/<domain>/domain --bundler=none --unitTestRunner=vitest \
  --tags=scope:<domain>,type:domain --dry-run
```

A new `scope:<domain>` also needs its own block in `eslint.config.mjs`. Copy the
`scope:ticketing` block there.

## Deep-Dive Docs

| When you are working on…                                            | Load                                             |
| ------------------------------------------------------------------- | ------------------------------------------------ |
| Any UI: colour, type, spacing, layout, focus, accessibility         | [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) |
| Building or using a component (button, input, alert, modal, table…) | [`docs/COMPONENTS.md`](docs/COMPONENTS.md)       |
| Why the stack is what it is; adding a decision                      | [`docs/adr/`](docs/adr/)                         |

## Architecture

### Project structure

```text
apps/
  portal/                 # bootstrap, shell layout, top-level lazy routes ONLY
  portal-e2e/             # Playwright end-to-end tests
libs/
  shared/
    ui/                   # design system: tokens (src/styles/theme.css) + components
  <domain>/               # added per business domain, e.g. libs/customers/
    feature/              # routed pages, use-case orchestration
    data-access/          # API clients, state, DTO ↔ model mapping
    domain/               # pure TS models and business rules (no Angular)
    ui/                   # domain presentation components
  platform/               # added when needed
    auth/  config/  http/ # identity, validated runtime config, interceptors
tools/generators/         # workspace generators (to come)
docs/                     # DESIGN_SYSTEM.md, COMPONENTS.md, adr/
```

**Do not create one library per component.** Add a project only when it creates an ownership,
dependency or build boundary. Keep tests next to the code (`*.spec.ts`).

### Projects today

| Project                 | Path                         | Tags                                  | Import path                  |
| ----------------------- | ---------------------------- | ------------------------------------- | ---------------------------- |
| `portal`                | `apps/portal`                | `scope:portal`, `type:app`            | (app)                        |
| `portal-e2e`            | `apps/portal-e2e`            | `scope:portal`, `type:e2e`            | (e2e)                        |
| `shared-ui`             | `libs/shared/ui`             | `scope:shared`, `type:ui`             | `@ras/shared/ui`             |
| `ticketing-domain`      | `libs/ticketing/domain`      | `scope:ticketing`, `type:domain`      | `@ras/ticketing/domain`      |
| `ticketing-data-access` | `libs/ticketing/data-access` | `scope:ticketing`, `type:data-access` | `@ras/ticketing/data-access` |
| `ticketing-ui`          | `libs/ticketing/ui`          | `scope:ticketing`, `type:ui`          | `@ras/ticketing/ui`          |
| `ticketing-feature`     | `libs/ticketing/feature`     | `scope:ticketing`, `type:feature`     | `@ras/ticketing/feature`     |

### Tags and dependency policy (enforced by `@nx/enforce-module-boundaries`)

Every project carries **exactly one `scope:*` and one `type:*` tag**. An untagged project is
a bug. Scope and type constraints both apply (logical AND).

| Source type        | May depend on                                        |
| ------------------ | ---------------------------------------------------- |
| `type:app`         | feature, platform, ui, domain, util                  |
| `type:feature`     | ui, data-access, domain, platform, util              |
| `type:data-access` | domain, platform, util                               |
| `type:ui`          | ui, domain, util. **Never data-access.**             |
| `type:domain`      | domain, util. **No `@angular/*` or `rxjs` imports.** |
| `type:platform`    | platform, util                                       |
| `type:util`        | util                                                 |

| Source scope             | May depend on                                 |
| ------------------------ | --------------------------------------------- |
| `scope:portal` (the app) | anything                                      |
| `scope:<domain>`         | same domain, `scope:shared`, `scope:platform` |
| `scope:platform`         | platform, shared                              |
| `scope:shared`           | shared only                                   |

The rules are in `eslint.config.mjs` and checked by `nx lint`. Never silence
`@nx/enforce-module-boundaries` with an eslint-disable. If the graph needs a new edge, change
the policy in a reviewed PR and record why in an ADR.

### Import rules

1. **Public entry points only**: `import { Button } from '@ras/shared/ui'`. Never deep-import
   into another project's `src/lib/...`, and never use a relative path that crosses a project
   boundary.
2. Path aliases live in `tsconfig.base.json` → `paths`, written by generators as `@ras/<path>`.
3. Cross-domain integration goes through explicit contracts (a `type:domain` or
   `scope:shared` contract lib), not by importing another domain's internals.
4. No barrel re-exports that pull a whole lib eagerly into a lazy route.
5. File and folder names are kebab-case. Angular v20+ naming: `button.ts` exports `Button`,
   with no `.component`/`.directive` suffix. Component/directive selectors use the `ras` prefix
   (lint-enforced).

## Application Conventions

- **Standalone only**, zoneless (Angular's default change detection since v21; there is no
  `zone.js`). Use `input()`, `output()`, `model()`, `computed()` and `signal()`, not decorators
  or manual `ChangeDetectorRef` calls.
- **Signals for local/UI state, RxJS for async streams.** Adopt NgRx SignalStore only for
  feature state that needs structured orchestration (needs an ADR).
- **Routing**: the app shell lazy-loads each feature
  (`loadComponent`/`loadChildren: () => import('@ras/<domain>/feature')`). Feature-scoped
  providers go on the route, not in `app.config.ts`. Keep the shell thin.
- **HTTP**: never call `HttpClient` from a presentation component. API clients, runtime
  validation, error mapping and interceptors live in `data-access`/`platform` libs.
- **Forms**: Angular reactive forms.
- **Security**: no secrets in the browser bundle. Route guards are UX, not authorization: the
  server authorizes. Never use `bypassSecurityTrust*` without a reviewed reason.
- **Strictness**: `strict`, `strictTemplates`, `strictInjectionParameters` and
  `typeCheckHostBindings` are on. Fix type errors; do not cast them away with `any` or `!`.

## Styling

- **Tailwind CSS v4** via PostCSS (`.postcssrc.json`). The entry is
  `apps/portal/src/styles.css`. Tokens are in `libs/shared/ui/src/styles/theme.css` (`@theme`).
- **Only design tokens exist.** The default Tailwind colour palette and breakpoints are wiped
  (`--color-*: initial`), so `bg-blue-500`/`text-red-600` simply do not compile. Use `bg-primary`,
  `text-ink`, `bg-canvas`, `text-error`, `border-brand-cyan` and so on. To add a token, add it to
  `theme.css` **and** `docs/DESIGN_SYSTEM.md` in the same change.
- Tailwind scans only `apps/portal/src` and `libs/` (explicit `@source`). A class built from
  string concatenation at runtime will not be generated, so write full class names.
- Fonts: Lexend (display/headings) + Open Sans (body/UI), loaded from Google Fonts in
  `index.html`.
- Behaviour (overlay, focus trap, a11y, listbox, table, drag and drop) comes from
  **`@angular/cdk`**. Do not add Angular Material, PrimeNG or another component library.
- Shared components go in `libs/shared/ui`. Domain-specific presentation goes in
  `libs/<domain>/ui`.

For any UI task, ALWAYS read [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) and
[`docs/COMPONENTS.md`](docs/COMPONENTS.md) first.

## Testing Requirements

- Unit: Vitest + Angular TestBed (`@analogjs/vitest-angular`, jsdom). Specs sit next to the
  source as `*.spec.ts`. Every new component/service/pure function gets a spec covering its
  behaviour, not its implementation.
- E2E: Playwright in `apps/portal-e2e/src`. Locate by role/label (`getByRole`), never by CSS
  class. The webServer starts `portal:serve` locally and `portal:serve-static` in CI.
- A boundary-rule change gets a negative test: add a forbidden import, confirm
  `nx lint` fails, revert.
- Visual changes: drive the running app in a real browser (Playwright) and look at it. Put
  screenshots in `/.tmp/`, which is not committed.

## Working a Task

- **Execute plans inline.** Use subagents only when a plan spans independent subsystems with no
  shared test harness.
- **Ask decisions in one batch.** One `AskUserQuestion` with up to four questions, recommended
  option first.
- **Never sleep-poll** a background task or subagent; its notification is the wake-up.
- **Work on a branch/worktree**, never directly on `main`. Commit with conventional-commit
  messages (`feat:`, `fix:`, `chore:`, `docs:`).
- **A failing e2e spec is re-run alone before it counts as red.**

## Important Notes

- **`references/` is local-only** (RFP/proposal material, ignored by git). Read it for domain
  context when asked. **Never commit it, quote it into code, or copy it into docs.** The repo
  is public. The RFP and proposal PDFs are never quoted. One exception: the ticketing
  prototype (`references/RAMP-Ph2_ESCO_Ticketing_Prototype.html`) is allowed as design input
  for SW-5. Its sample data, UI copy and logo may be reproduced in code; the file itself is
  still never committed.
- Run the quality gates above before reporting a task complete, and paste the output.
- Use generators with `--dry-run` first. Inspect `nx graph` after adding or removing projects.
- Keep dependencies lean. Every new runtime dependency needs a reason (and an ADR if it shapes
  the architecture).
- Accessibility is a requirement, not a polish step: WCAG 2.1 AA, keyboard-operable, visible
  focus (see DESIGN_SYSTEM → Accessibility).

## Design Presentation Rule

When proposing any new screen or significant UI change, present it as a **browser-rendered
HTML mockup** using the tokens from `docs/DESIGN_SYSTEM.md`, never ASCII art. Show one mockup
of the recommended design when the surface follows an existing pattern, and 2–3 variants only
when the surface is new or options are requested.
