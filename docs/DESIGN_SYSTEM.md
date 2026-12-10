# Design System

The visual foundation for the RAS portal. It is derived from the public **Con Edison** web UI
and the Con Edison Enterprise Design System (EDS) case study, then translated into **Tailwind
CSS v4 tokens + Angular CDK**.

- **Tokens (source of truth in code):** `libs/shared/ui/src/styles/theme.css`
- **Components:** [`COMPONENTS.md`](COMPONENTS.md)
- **Rule:** a token exists in `theme.css` and in this document, or it does not exist. Change
  both in the same PR.

---

## 1. Sources and provenance

Researched 2026-12-10. Con Edison does not publish brand guidelines or EDS token names. Every
value below is labelled with where it came from.

| Label   | Meaning                                                                                                                                                    |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CSS** | Read from Con Edison's production stylesheets (`coned.com` / `conedison.com`, `main-prod.min.css`, `home-page-prod.min.css`) and the logo SVG.             |
| **CS**  | From the case study text or screenshots: [amandawhelen.com/projects/con-edison-design-system](https://amandawhelen.com/projects/con-edison-design-system). |
| **RAS** | Our own decision, where the sources are silent or contradict each other.                                                                                   |

Sources:

- https://www.conedison.com/en and https://www.coned.com/en (shared Sitecore stylesheet)
- https://amandawhelen.com/projects/con-edison-design-system: EDS principles, governance,
  accessibility remediation board, `ce-Button` matrix, mobile data-table pattern
- https://www.fontsinuse.com/uses/48676/coned-where-clean-energy-lives-campaign: marketing
  typeface (Futura Maxi), not used in the web UI

Out of scope: Orange & Rockland (`.is-oru`) colours, the proprietary `coned-icons` icon font,
and the commercial Futura typeface. None of these are copied.

---

## 2. Principles (from the EDS case study)

1. **Accessibility is a system constraint.** WCAG 2.1 AA is built into every component, not
   audited in afterwards. A component that fails contrast or keyboard use is not done.
2. **In-house components.** Shared components are ours, built on Angular CDK behaviour, so
   branding stays consistent and no UI-kit licence is needed. Do not add Material, PrimeNG, etc.
3. **A platform, not a static library.** Components are documented with Usage, Anatomy,
   Sizing and States, and responsive behaviour (mobile, tablet, desktop) is part of the spec.
4. **Governance.** A new shared component or token follows proposal → review → ship: open a
   PR that updates `theme.css` or `libs/shared/ui` **and** this doc or `COMPONENTS.md`.
5. **Utilitarian and high-contrast.** The tone is a public utility serving people under time
   pressure (outages, bills, service requests). Choose clarity over decoration.

**Visual signature:** a light-gray canvas with white content panels, square corners on surfaces,
pill-shaped buttons, bold geometric headings, and a thin cyan accent rule.

---

## 3. Colour

The default Tailwind palette is wiped (`--color-*: initial`). Only these utilities exist:
`bg-*`, `text-*`, `border-*`, `fill-*` and so on, each with the token names below.

### Brand and interactive

| Token                    | Hex                   | Role                                                                                                                | Source         |
| ------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------- |
| `brand-cyan`             | `#069BD7`             | Logo blue. **Decorative only**: 3px accent rules on headers, cards, table heads, dropdowns. Never text (3.14:1).    | CSS (logo SVG) |
| `primary`                | `#0078CF`             | Links, filled buttons, active tab underline, modal top border, info alert, pagination.                              | CSS            |
| `primary-dark`           | `#005AA3`             | Hover/pressed state of primary, **the focus ring**.                                                                 | CSS            |
| `accent-light-blue`      | `#78CDF0`             | Selected link on dark (`gray-900`) bars only.                                                                       | CSS            |
| `primary-50`             | `#E8F5FB`             | Row hover, current nav item, `New` badge, Company messages. Text on it is `primary-dark` or `ink`, never `primary`. | RAS            |
| `primary-100`            | `#CDEAF6`             | `In progress` badge, current progress-step halo, Company message border.                                            | RAS            |
| `purple` / `purple-dark` | `#76489D` / `#4F2C6C` | Secondary alert/button variant. Use sparingly.                                                                      | CSS            |

### Neutrals

| Token                    | Hex       | Role                                                             | Source                   |
| ------------------------ | --------- | ---------------------------------------------------------------- | ------------------------ |
| `white` / `surface`      | `#FFFFFF` | Panels, cards, inputs, modals                                    | CSS                      |
| `gray-50`                | `#F8F8F8` | Hover background (accordion, secondary button)                   | CSS                      |
| `gray-100`               | `#F0F0F0` | Subtle fills                                                     | CSS                      |
| `gray-200` / `canvas`    | `#E6E6E6` | **Page background**, primary footer, disabled fill               | CSS                      |
| `gray-300`               | `#D1D1D1` | Decorative card borders. **Fails 3:1, never an input boundary.** | CSS                      |
| `gray-600` / `ink-muted` | `#636363` | Secondary text, labels, input underline, dividers                | CSS + CS ("Medium Grey") |
| `gray-900` / `ink`       | `#2A2A2A` | **Body text**, dark utility bar, secondary footer                | CSS + CS ("Dark Grey")   |
| `black`                  | `#000000` | Footer link hover only                                           | CSS                      |

### Semantic

| Token            | Hex       | Role                                                                                                  | Source                 |
| ---------------- | --------- | ----------------------------------------------------------------------------------------------------- | ---------------------- |
| `success`        | `#00882B` | Success alert. Checked checkbox/radio/switch. Completed status.                                       | CSS                    |
| `error`          | `#D93927` | Error alert, field error text/icon/border, open/urgent status                                         | CSS + CS ("Alert Red") |
| `error-bg`       | `#FCF0EE` | Tinted background of an input in error                                                                | CS                     |
| `warning-bg`     | `#FDEE8A` | Warning alert background (text is `ink`)                                                              | CSS                    |
| `warning-border` | `#E3D67C` | Bottom border of a warning alert                                                                      | CSS                    |
| `info`           | `#0078CF` | Info alert (same value as `primary`)                                                                  | CSS                    |
| `attention`      | `#E0996B` | **Decorative only** (2.35:1 on white): row stripe, tile top border, 8–14 day bucket fill. Never text. | RAS                    |
| `attention-50`   | `#FBEFE6` | Awaiting badge, hot nav counts, High priority badge                                                   | RAS                    |
| `attention-ink`  | `#7A3F12` | Text on `attention-50` (7.30:1) and near-target age                                                   | RAS                    |
| `flag`           | `#8C6605` | Flagged state text and tile border. On `flag-50` use weight 600+ (4.55:1).                            | RAS                    |
| `flag-50`        | `#F6EFDC` | Flagged fill, internal-note bubble                                                                    | RAS                    |
| `flag-border`    | `#E3D3A6` | Decorative border on `flag-50` surfaces                                                               | RAS                    |

### Usage rules

- Use **semantic aliases** (`canvas`, `surface`, `ink`, `ink-muted`) in feature code. Use raw
  grays only inside `libs/shared/ui`.
- Put blue text (`text-primary`) on **white surfaces only**. On `canvas` it falls to 3.67:1.
- Put error text on **white**, never on `error-bg` (4.13:1). This is the exact failure the EDS
  audit flagged.
- Never signal status with colour alone. Pair it with an icon, a label or a pattern.
- There is no dark mode. Do not add one without an ADR.

---

## 4. Typography

| Role                                   | Family                            | Token                 | Fallback stack                                          |
| -------------------------------------- | --------------------------------- | --------------------- | ------------------------------------------------------- |
| Display, headings, eyebrows, nav, tabs | **Lexend** (Google Fonts, OFL)    | `font-display`        | `Lexend, system-ui, "Segoe UI", Arial, sans-serif`      |
| Body, UI, inputs, buttons              | **Open Sans** (Google Fonts, OFL) | `font-sans` (default) | `"Open Sans", "Segoe UI", Arial, Helvetica, sans-serif` |

Loaded weights: Lexend 400/600/800, Open Sans 400/600/700/800 (`apps/portal/src/index.html`).

### Type scale

Sizes in px, written as size/line-height. The default Tailwind `text-base`/`text-sm`/`text-xs`
sizes (16/14/12) match the source and are kept; `theme.css` overrides the `text-sm`/`text-xs`
line-heights to the source's 21/18.

| Role                                 | Utility                              | Mobile   | ≥ `md` (768) | Weight                                           |
| ------------------------------------ | ------------------------------------ | -------- | ------------ | ------------------------------------------------ |
| Display / hero                       | `text-h1 md:text-display`            | 33/43    | 46/60        | Lexend 800                                       |
| H1: page, modal, article title       | `text-h1`                            | 29–33/43 | 33/43        | Lexend 800                                       |
| H2: section, tab label, accordion    | `text-h2`                            | 23/30    | 23/30        | Lexend 800                                       |
| H3                                   | `text-h3`                            | 20/30    | 20/30        | Lexend 800 or 600                                |
| H4: card title, table caption        | `text-base md:text-h4`               | 16/24    | 18/27        | Lexend 800                                       |
| Body large (main reading size)       | `text-body-lg`                       | 18/27    | 18/27        | Open Sans 400/600                                |
| Body                                 | `text-base`                          | 16/24    | 16/24        | Open Sans 400                                    |
| Small                                | `text-sm`                            | 14/21    | 14/21        | Open Sans 400/600                                |
| Caption, eyebrow, breadcrumb, footer | `text-xs`                            | 12/18    | 12/18        | Open Sans 600, or Lexend 400 uppercase (eyebrow) |
| Button label                         | `text-base font-extrabold uppercase` | 16/18    | 16/18        | Open Sans 800                                    |

Rules:

- `h1` to `h4` get `font-display font-extrabold text-ink` from the base layer. Use one `h1` per
  page and do not skip heading levels.
- Body copy should be about 65–75 characters per line (`max-w-prose`).
- Uppercase is for button labels, eyebrows and small nav links only, never for sentences.

---

## 5. Spacing, layout and grid

- **Spacing scale:** Tailwind's 4px base (`--spacing: 0.25rem`). Con Edison's rhythm is
  multiples of **5px**. Express those with fractional steps: `2.5` = 10px, `5` = 20px,
  `7.5` = 30px, `10` = 40px, `12.5` = 50px, `15` = 60px. Use the 5px rhythm for page and section
  spacing, and 4/8/16/24/32 for dense component internals. **RAS**
- **Page width:** `max-w-content` (1400px), centred, with `px-2.5 md:px-5` gutters.
- **Page composition:** `bg-canvas` page, `bg-surface` panels. Panels are square-cornered and
  separated by 20px (`gap-5`).
- **Header offset:** 60px header bar (`h-15`) with a 3px `brand-cyan` bottom rule.
- **Card grid:** 1 column, then 2 at `md`, then 3 at `xl`, with 10–20px gutters:
  `grid gap-5 md:grid-cols-2 xl:grid-cols-3`.
- **Modal width:** `max-w-modal` (690px).

### Breakpoints

The Tailwind defaults are replaced. Mobile-first, `min-width`:

| Token | px      | Notes                                                                       |
| ----- | ------- | --------------------------------------------------------------------------- |
| `sm`  | 440     | Small phone → large phone                                                   |
| `md`  | **768** | **Primary breakpoint**: most layout switches happen here; hero/display type |
| `lg`  | 1024    | Wider nav                                                                   |
| `xl`  | 1100    | 3-column card grid                                                          |
| `2xl` | 1400    | Content max-width reached                                                   |

### Radius

| Token                    | Value | Use                                                                                                                                                                                 |
| ------------------------ | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rounded-none` (default) | 0     | **Surfaces, cards, inputs, modals, focus rings.** The system is square by default.                                                                                                  |
| `rounded-sm`             | 4px   | Outline-style buttons, inline info messages. Also **dense application surfaces** (ticketing tiles, cards, table wrapper, thread messages, toasts, `sm` controls), per SW-5 spec D6. |
| `rounded-card`           | 8px   | Program/status tiles (newer pattern)                                                                                                                                                |
| `rounded-pill`           | 50px  | **All buttons**                                                                                                                                                                     |
| `rounded-full`           | 50%   | Icon circles, radios, switch knob                                                                                                                                                   |

### Elevation

Almost flat. Use a shadow only when a surface floats.

| Token            | Value                             | Use                                      |
| ---------------- | --------------------------------- | ---------------------------------------- |
| `shadow-raised`  | `0 1px 5px 0 rgb(0 0 0/.25)`      | Small raised controls, sticky bars       |
| `shadow-overlay` | `0 2px 12px 0 rgb(0 0 0/.25)`     | Menus, popovers, tooltips (CDK Overlay)  |
| `shadow-focus`   | `0 0 12px -2px rgb(0 90 163/.26)` | Optional glow paired with the focus ring |
| Modal scrim      | `bg-black/50`                     | CDK Dialog backdrop                      |

### Motion

`duration-200 ease` for colour and state changes, and `duration-400` for expand/collapse. The
input underline grows from the centre over 400ms. Respect `prefers-reduced-motion`
(`motion-reduce:transition-none`).

---

## 6. Iconography

- **RAS decision:** Material Symbols Outlined (Apache-2.0) or Lucide (ISC), 24px, inheriting
  `currentColor`. The proprietary `coned-icons` font is not used.
- **Pattern:** the case study uses simple line icons (chevrons, search, hamburger, account,
  pagination arrows). Icon-only controls sit in a circle at least 40px across, with a 2px
  `primary` border.
- Every icon-only control needs an `aria-label`. A decorative icon gets `aria-hidden="true"`.
- The icon library choice is open. Record it in an ADR before adding the dependency.

---

## 7. Accessibility

Target: **WCAG 2.1 AA**.

### Verified contrast pairs

| Pair                              | Ratio    | Use                                                        |
| --------------------------------- | -------- | ---------------------------------------------------------- |
| `ink` on `surface`                | 14.35    | ✅ body text                                               |
| `ink` on `canvas`                 | 11.50    | ✅                                                         |
| `ink-muted` on `surface`          | 6.01     | ✅ secondary text                                          |
| `ink-muted` on `canvas`           | 4.81     | ✅                                                         |
| white on `primary-dark`           | 7.02     | ✅                                                         |
| white on `primary`                | **4.58** | ✅ barely. **Never lighten `primary`** or put it on a tint |
| white on `error`                  | 4.60     | ✅                                                         |
| white on `success`                | 4.61     | ✅                                                         |
| white on `purple`                 | 6.60     | ✅                                                         |
| `ink` on `warning-bg`             | 12.15    | ✅                                                         |
| `accent-light-blue` on `gray-900` | 8.06     | ✅                                                         |
| `primary-dark` on `gray-50`       | 6.61     | ✅ secondary button label on hover                         |
| `primary` on `canvas`             | 3.67     | ⚠️ large text / UI only                                    |
| `primary` on `gray-50`            | 4.31     | ❌ fails AA for body-size text; use `primary-dark`         |
| `brand-cyan` on white             | 3.14     | ⚠️ decoration and icons only                               |
| `error` on `error-bg`             | 4.13     | ⚠️ do not use for text                                     |
| `gray-300` on white               | 1.53     | ❌ decorative borders only                                 |
| `ink-muted` on `gray-900`         | 2.39     | ❌ never                                                   |
| `primary-dark` on `primary-50`    | 6.31     | ✅ text on the light blue tint                             |
| `ink` on `primary-50`             | 12.91    | ✅                                                         |
| `primary` on `primary-50`         | 4.12     | ❌ never                                                   |
| `primary-dark` on `primary-100`   | 5.58     | ✅ `In progress` badge                                     |
| `attention-ink` on `attention-50` | 7.30     | ✅ Awaiting badge, hot counts                              |
| `flag` on `flag-50`               | 4.55     | ✅ weight 600+ only                                        |
| `attention` on white              | 2.35     | ❌ decorative only                                         |

### Focus

- **One focus style app-wide (RAS decision):** a 2px `primary-dark` outline with a 2px offset
  and a white 4px halo, shown via `:focus-visible` (keyboard only). It is defined once in the
  `theme.css` base layer. Do not remove outlines or restyle focus per component.
- The source CSS uses green `success` for input focus underlines. We keep green for the
  _filled/valid_ underline state only. Keyboard focus is always `primary-dark`.

### Other rules

- Put a skip link first in the DOM. The portal shell has one, targeting `#main`.
- Use landmarks: `header`, `nav[aria-label]` and `main#main`; add `footer` when the page has one (the ticketing shell has none).
- Touch targets are at least 44px. The system default is larger: buttons are 50px and
  pagination 75px.
- Disabled controls use `opacity-50` with `cursor-not-allowed`. Prefer explaining why
  something is unavailable over disabling it silently.
- Form errors are text, linked with `aria-describedby`, and announced. Colour alone is never
  enough.
- Dialogs trap focus and restore it on close (CDK `Dialog` does this; use it).
- When you check contrast in review, include the hover, focus, disabled and error states.
