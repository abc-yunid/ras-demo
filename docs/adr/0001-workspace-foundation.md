# ADR 0001 — Workspace foundation

- Status: accepted
- Date: 2026-12-10

## Context

Greenfield enterprise SPA for the Retail Access System. Implementation guidance: the Nx Angular
enterprise guide (internal, not in the repo) and the official `nrwl/angular-template`.

## Decisions

| Topic            | Decision                                                                                                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace        | Nx 24.1 integrated monorepo, seeded from `nrwl/angular-template`; demo `shop`, `api` and libraries removed.                                                                                        |
| Applications     | One deployable app (`apps/portal`) + `apps/portal-e2e`. More apps only on a concrete need.                                                                                                         |
| Rendering        | Client-side SPA, no SSR. Static hosting; build once, deploy many (runtime config to come).                                                                                                         |
| Backend          | Out of scope for this repo; no Express/BFF until justified.                                                                                                                                        |
| Toolchain        | Node 24.22.2 LTS (`.nvmrc`), pnpm 12.18.0 (`packageManager`), TypeScript 6.0.3, strict TS + strict templates.                                                                                      |
| Angular          | Standalone components, zoneless change detection, Signals for local state, RxJS for async streams.                                                                                                 |
| UI system        | Angular CDK (behaviour, a11y, overlay) + Tailwind CSS v4 with project design tokens. No Material/PrimeNG. Visual language derived from the public Con Edison web UI — see `docs/DESIGN_SYSTEM.md`. |
| Testing          | Vitest (via `@analogjs/vitest-angular`) for unit tests, Playwright (Chromium) for e2e.                                                                                                             |
| Boundaries       | Every project tagged `scope:*` + `type:*`; enforced by `@nx/enforce-module-boundaries` in `eslint.config.mjs`.                                                                                     |
| Libraries folder | `libs/` (the template's `packages/` was renamed to match the guide).                                                                                                                               |
| CI               | GitHub Actions, `nx affected`, no Nx Cloud.                                                                                                                                                        |

## Open (record a new ADR when decided)

Identity provider / OIDC flow, runtime configuration loading, API client generation (OpenAPI),
state library (NgRx SignalStore) adoption, Storybook, localisation, coverage thresholds.
