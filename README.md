# RAS Demo — Retail Access System portal

Nx 24 + Angular 22 workspace, seeded from the official
[Nx Angular template](https://github.com/nrwl/angular-template) with the demo shop/API removed.
One application shell (`portal`), one shared UI library, design tokens, architecture rules
and the first domain: ticketing (`libs/ticketing/`), the ESCO Ticketing page.

## Requirements

- Node **24.22.2** (`nvm use` reads `.nvmrc`)
- pnpm **12.18.0** (pinned via `packageManager`; Corepack or a global pnpm will switch to it)

## Run it

```bash
nvm use
pnpm install --frozen-lockfile
pnpm start                  # nx serve portal → http://localhost:4200
```

## Quality gates

```bash
pnpm exec nx run-many -t lint test build typecheck
pnpm exec playwright install chromium   # once per machine
pnpm exec nx run portal-e2e:e2e
pnpm exec nx format:check
pnpm exec nx graph                      # project graph
```

## Where to read next

- [`AGENTS.md`](AGENTS.md) — structure, commands, tags and import rules (humans and AI agents)
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — tokens, typography, colour, layout, a11y
- [`docs/COMPONENTS.md`](docs/COMPONENTS.md) — component inventory and usage rules
- [`docs/adr/`](docs/adr/) — architecture decisions
