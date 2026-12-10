# Components

The component inventory for `@ras/shared/ui`. Each entry gives anatomy, variants, states,
usage rules, the Angular CDK primitive it builds on, and a Tailwind recipe using the tokens in
[`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md). The patterns are derived from the Con Edison web UI and
the EDS case study. See DESIGN_SYSTEM → Sources for provenance.

## Conventions for every shared component

- It lives in `libs/shared/ui/src/lib/<name>/<name>.ts`, is exported from
  `libs/shared/ui/src/index.ts`, and has a spec next to it.
- Use the `ras` selector prefix. Prefer an **attribute directive on a native element**
  (`button[rasButton]`, `input[rasInput]`) over a wrapper component, so native semantics,
  forms and a11y work for free.
- APIs are signal-based: `input()`, `output()`, `model()`. Use the Angular v20+ naming
  convention: the file `button.ts` exports `Button`.
- Use token utilities only. Write full class strings, never concatenated fragments, because
  Tailwind cannot see dynamic names.
- Behaviour (overlay, focus trap, keyboard navigation, live regions) comes from
  `@angular/cdk`. Never hand-roll it.
- Documentation sections follow the EDS format: **Usage · Anatomy · Variants · States ·
  Accessibility**.

## Inventory

| Component                                                     | Status                                                       | Built on                                            |
| ------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| [Button](#button)                                             | ✅ **Built**: `Button` (`button[rasButton]`, `a[rasButton]`) | native `<button>`/`<a>`                             |
| [Text input / select / textarea](#text-input-select-textarea) | Planned                                                      | native + `ReactiveForms`, `@angular/cdk/text-field` |
| [Checkbox / radio / switch](#checkbox-radio-switch)           | Planned                                                      | native inputs                                       |
| [Alert banner](#alert-banner)                                 | Planned                                                      | `@angular/cdk/a11y` `LiveAnnouncer`                 |
| [Card](#card)                                                 | Planned                                                      | plain markup                                        |
| [Modal / dialog](#modal-dialog)                               | Planned                                                      | `@angular/cdk/dialog`                               |
| [Tabs](#tabs)                                                 | Planned                                                      | `@angular/cdk/a11y` `FocusKeyManager`               |
| [Accordion](#accordion)                                       | Planned                                                      | `@angular/cdk/accordion`                            |
| [Data table](#data-table)                                     | Planned                                                      | `@angular/cdk/table`                                |
| [Status badge](#status-badge)                                 | Planned                                                      | plain markup                                        |
| [Pagination](#pagination)                                     | Planned                                                      | native buttons                                      |
| [Header / navigation](#header-navigation)                     | Shell markup in `apps/portal`                                | `@angular/cdk/overlay` (menus)                      |
| [Footer](#footer)                                             | Shell markup in `apps/portal`                                | plain markup                                        |
| [Tooltip](#tooltip)                                           | Planned                                                      | `@angular/cdk/overlay`                              |
| [Spinner](#spinner)                                           | Planned                                                      | plain markup + `aria-busy`                          |

Promote a "Planned" item when the first feature needs it, not before. Update this table in the
same PR.

---

## Button

**Usage:** an action (`<button>`) or a navigation that looks like an action (`<a>`). Use **one
primary per view**. In dialogs and forms, the cancel/link action sits to the left of the
primary. Buttons stack full-width on mobile and sit in a row from `md`.

```html
<button rasButton type="submit">Pay bill</button>
<button rasButton="secondary" type="button">Save draft</button>
<a rasButton="link" routerLink="/help">Get help</a>
```

```ts
import { Button } from '@ras/shared/ui';
```

**Anatomy:** a pill container, then an optional leading icon, then an UPPERCASE label, then an
optional trailing icon (→ forward, ← back).

| Variant             | Look                                                                                                                                        | Source               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `primary` (default) | Filled `primary`, white label, 2px `primary` border, 50px min-height, 25px horizontal padding, `rounded-pill`, Open Sans 16 / 800 uppercase | CSS + CS `ce-Button` |
| `secondary`         | White fill, 2px `primary` border, `primary` label                                                                                           | CSS + CS             |
| `link`              | Transparent, `primary`, underlined, no padding: the tertiary text CTA                                                                       | CSS                  |

Planned additions, on demand: `size="sm"` (tertiary/quaternary in the CS matrix), a
high-emphasis variant (60px, Lexend 18 / 800, full width up to 440px), and an icon-only circle
(40px+, requires `aria-label`).

| State    | Treatment                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hover    | primary → `primary-dark` fill; secondary → `gray-50` fill, `primary-dark` label                                                                                                                                                                                                                                                                                                                              |
| Focus    | global `:focus-visible` ring (`primary-dark` + white halo)                                                                                                                                                                                                                                                                                                                                                   |
| Pressed  | `primary-dark`                                                                                                                                                                                                                                                                                                                                                                                               |
| Disabled | `disabled:` gray fill/text and `opacity-50`. On `<a>` use `aria-disabled="true"` (static or `[attr.aria-disabled]`): the directive drops the link from the tab order (`tabindex="-1"`) and cancels every click, Enter included, before `routerLink` or a `(click)` sees it. Give such a link its own tabindex as `tabindex` or `[tabindex]`, not `[attr.tabindex]`, so it is re-enabled at the current value |
| Loading  | Planned: label swaps for a spinner, `aria-busy="true"`, keeps its width                                                                                                                                                                                                                                                                                                                                      |

**Accessibility:**

- Always set `type` on `<button>`.
- Never put a click handler on a `<div>`.
- Do not disable a submit button to signal validation errors. Let the user submit and show
  the errors.

---

## Text input, select, textarea

**Usage:** all form fields. Use them with Reactive Forms. Every field has a visible label;
a placeholder is not a label.

**Anatomy (floating-label field, source):**

- A 70px-tall white field with no box, only a **bottom underline**.
- The label sits inside the field, then floats up to 14px when the field is focused or filled.
- The value is Open Sans 18/27 600 `ink`.
- Optional helper text, then error text with an icon below the field.

| State                | Treatment                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| Default              | 2px `gray-600` underline, `ink-muted` label                                                                   |
| Focus                | Global focus ring. The underline grows from the centre (400ms)                                                |
| Filled / valid       | Underline and floated label `success`                                                                         |
| Error                | Message `text-sm font-semibold text-error` with an icon. Field background `error-bg`; label stays `ink-muted` |
| Disabled / read-only | `opacity-50`                                                                                                  |

Recipe (sketch):

```html
<label class="block">
  <span class="text-sm font-semibold text-ink-muted">Account number</span>
  <input
    rasInput
    class="h-17.5 w-full border-0 border-b-2 border-gray-600 bg-white px-5 text-body-lg font-semibold text-ink
                aria-invalid:bg-error-bg"
    aria-describedby="acct-err"
  />
</label>
<p id="acct-err" class="mt-2.5 text-sm font-semibold text-error">Enter the 15-digit account number.</p>
```

- The select uses the same anatomy (72px, custom chevron, `appearance-none`).
- The textarea uses the same type, with padding 33px 20px; add `cdkTextareaAutosize`.

**Accessibility:**

- Link errors with `aria-describedby` and set `aria-invalid="true"`.
- On submit, move focus to the first invalid field.
- Error text sits on white, not on `error-bg` (contrast).

---

## Checkbox, radio, switch

| Control       | Anatomy                                                                      | Checked                      |
| ------------- | ---------------------------------------------------------------------------- | ---------------------------- |
| Checkbox      | Square, 2px `gray-600` border                                                | `success` fill, white check  |
| Checkbox tile | Bordered tile (2px, padding 20px 25px) wrapping a checkbox and text          | Same as checkbox             |
| Radio         | 50px circle hit area, 2px `gray-600` ring                                    | `success` ring and inner dot |
| Switch        | 55×30px track (48px wide at < `sm`), `rounded-[20px]`, 2px `gray-600` border | `success` border and knob    |

**Implementation:**

- Style native `<input type="checkbox|radio">` with `appearance-none`, so keyboard and form
  behaviour stay native.
- A switch is `<button role="switch" [attr.aria-checked]>` or a checkbox with `role="switch"`.

**Accessibility:**

- Group radios in a `fieldset` with a `legend`.
- The label is clickable.
- The state must not rely on colour alone, so keep the check mark and the dot.

---

## Alert banner

**Usage:**

- Site-wide or page-level notices: outages, emergencies, payment status, system messages.
- Inline messages go next to the content they describe.

**Anatomy:**

- A full-width bar (`py-4` at `md`).
- Inside, in order: a type icon, the title (Lexend 16 / 800, inline), the text
  (Open Sans 16/24), an optional CTA (uppercase, underlined on hover), and an optional close
  button (40px).
- CTAs stack on mobile and sit in a row at `md`.

| Variant   | Background                                         | Text  | Use                                           |
| --------- | -------------------------------------------------- | ----- | --------------------------------------------- |
| `error`   | `bg-error`                                         | white | Emergency, failure, outage affecting the user |
| `warning` | `bg-warning-bg` + `border-b border-warning-border` | `ink` | Degraded service, upcoming deadline           |
| `success` | `bg-success`                                       | white | Completed action                              |
| `info`    | `bg-info`                                          | white | Neutral notice                                |
| `purple`  | `bg-purple`                                        | white | Promotional or programme notice (rare)        |

Info message (inline, low emphasis): `border border-gray-600 rounded-sm bg-surface p-4`.

**Accessibility:**

- Use `role="alert"` (assertive) only for urgent errors.
- Use `role="status"` for everything else, or announce through the CDK `LiveAnnouncer`.
- The close button has `aria-label="Dismiss <title>"`.
- Never auto-dismiss errors.

---

## Card

| Pattern          | Anatomy                                                                                                                                                                                                                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Content card** | Mobile: horizontal, 126px image on the left. From `md`: vertical, 184px image on top. Content area has a 1px `gray-300` border on three sides. Inside: eyebrow (Lexend 12, uppercase, `ink-muted`), then title (Lexend 16→18 / 800), then body (14→16), then CTAs pinned to the bottom (`link` or `secondary` button, 10px gap). |
| **Tile**         | `bg-surface`, `border-t-3 border-brand-cyan`, 40px circular icon, title `text-h2`, description `text-body-lg`, `p-5 md:p-10`.                                                                                                                                                                                                    |
| **Status tile**  | `rounded-card`, a coloured top band (`primary` or `error`), status title `text-h2` in `success` or `ink`.                                                                                                                                                                                                                        |

**Rules:**

- Cards are square-cornered (except status tiles).
- The whole card is never a single giant link that contains other links. Pick one primary
  target.
- Lay cards out in a grid with `grid gap-5 md:grid-cols-2 xl:grid-cols-3`.

---

## Modal / dialog

**Built on** `@angular/cdk/dialog` (`Dialog.open`). That provides the focus trap, focus
restore, `Esc` to close, and `aria-modal`.

**Anatomy:**

- Backdrop: `bg-black/50`.
- Panel: `bg-surface`, `border-t-3 border-primary`.
  - Mobile: 95% wide, `p-5`.
  - From `md`: `max-w-modal`, `p-15`.
- Title: `text-h1`, above a 3px `gray-600` divider.
- Close icon button at the top right.
- Body: `text-body-lg`.
- Footer (`mt-12.5`): a `link` cancel button, then the `primary` action.

**Rules:**

- One task per dialog.
- A destructive confirmation names the object ("Delete ticket #123?") and puts the
  destructive action last.
- Never stack dialogs.

---

## Tabs

**Anatomy:**

- The tab list is Lexend 23 / 800 in `ink-muted`, with a 3px transparent bottom border.
- Hover: `gray-600` underline.
- Active: `primary` underline, `ink` text.
- **Mobile (below `md`):** becomes a select/dropdown.

**Implementation:**

- `role="tablist"`, `role="tab"` and `role="tabpanel"`, with `aria-selected` and
  `aria-controls`.
- Arrow-key navigation through the CDK `FocusKeyManager`, and roving `tabindex`.

---

## Accordion

**Built on** `@angular/cdk/accordion` (`CdkAccordion`, `CdkAccordionItem`).

**Anatomy:**

- Each item has a 1px `gray-600` bottom border.
- The header button is `bg-surface`, Lexend 20–23 / 800, with generous padding
  (`py-13.75 px-5`). Hover: `bg-gray-50`.
- A chevron on the right rotates when the item is expanded.
- The content is `text-body-lg` and animates height and opacity (`duration-400`).

**Accessibility:**

- The header is a `<button>` with `aria-expanded` and `aria-controls`.
- The panel has `role="region"` and an `aria-labelledby` pointing at its header.

---

## Data table

**Built on** `@angular/cdk/table`. Use `cdk-table` with native `<table>` markup.

**Desktop:**

- Caption: Lexend 18 / 800.
- Header row: `border-b-3 border-brand-cyan`; column heads `text-sm font-semibold text-ink-muted`.
- Body cells: `text-body-lg font-semibold text-ink`.
- Rows: separated by a 1px `gray-600` border.
- Width: content max 1180px.

**Mobile data table (the EDS standard pattern, from the case study):**

- A solid `bg-primary` header row with white labels.
- Each row is collapsed by default and shows: the record ID as a `primary` link, a
  [status badge](#status-badge), and a chevron.
- Tapping the row expands it into a two-column label/value grid.
- **No horizontal scrolling.**

**Toolbar (above):**

- An underlined search field with an icon.
- A small `primary` "Filter" dropdown (CDK Overlay menu).
- An outlined secondary action (for example "Download Excel").
- Optional switches.

**Pagination:** below the table (see [Pagination](#pagination)).

**Rules:**

- Sortable headers use a `<button>` inside the `th` with `aria-sort`.
- An empty state explains why the table is empty and what to do next.
- Show a loading state with `aria-busy` on the table.

---

## Status badge

An outlined pill: white fill, coloured 1–2px border and text,
`rounded-pill px-2.5 text-xs font-semibold uppercase`.

| Status        | Colour    |
| ------------- | --------- |
| Completed     | `success` |
| Open / urgent | `error`   |
| In progress   | `primary` |
| Closed        | `ink`     |

The colours are read off case-study screenshots. The text label is always present; colour is
never the only signal.

---

## Pagination

- Items are 75×75px (`size-18.75`), Lexend 20 / 800.
- Links: `bg-surface text-primary`.
- Current page: `border-2 border-primary` with `aria-current="page"`.
- Compact form for mobile and tables: first / prev, "Page **n** of N", next / last.
- Wrap it in `nav aria-label="Pagination"`.

---

## Header / navigation

This is **shell markup in `apps/portal/src/app/app.html`** today. Extract it to a shared
component when a second layout needs it.

**Primary bar:**

- White, `h-15`, with a 3px `brand-cyan` bottom rule.
- Logo/wordmark on the left.
- Blue `primary` action buttons, full bar height, Lexend 18 / 800 (for example Log in, Search).

**Secondary utility bar (optional):**

- `bg-gray-900`, Lexend 12–14 / 600 uppercase links in white.
- The selected link is `accent-light-blue`.

**Dropdown panels:** `border-b-3 border-brand-cyan`, `shadow-overlay`, built on CDK Overlay.

**Mobile:** a hamburger opens the menu panel (focus trapped, `Esc` closes).

**Breadcrumbs:** a white strip with a 1px `gray-600` bottom border, `text-xs font-semibold
text-ink-muted`, and `nav aria-label="Breadcrumb"`.

The **skip link** comes first in the DOM (already in the shell).

---

## Footer

**Primary footer:**

- `bg-canvas` with a 1px `gray-600` top border.
- Column heads Lexend 16 / 800.
- Links `text-xs font-semibold text-ink`, black on hover.
- Columns collapse to an accordion below `md`.

**Secondary/legal footer:** `bg-gray-900`, white 12px links and disclaimer. The shell uses
this one.

---

## Tooltip

**Built on** `@angular/cdk/overlay`. **Use sparingly**: never put required information in a
tooltip.

- **Trigger:** a circular `primary` "i" icon button with an `aria-label`. It opens on hover
  **and** on focus.
- **Panel:** `bg-surface shadow-overlay border-t-2 border-brand-cyan`, `text-xs text-ink`,
  max width 400px, generous padding.
- **Behaviour:** `Esc` closes it, and the trigger's `aria-describedby` points at the panel.

---

## Spinner

- A circular indeterminate spinner (32px radius) in `primary`.
- A submit button can morph into it while the request runs.
- The surrounding region gets `aria-busy="true"`, and a visually hidden "Loading…" text is
  announced.
- Honour `prefers-reduced-motion`: use a static indicator plus the text.

---

## Not copied from the source

- The `coned-icons` font.
- Tooltipster, jQuery, and the Sitecore markup.
- Orange & Rockland theming.

The case study's "utilities" (Photo Utility, Photo Gallery, In-App Survey) are product
features, not design-system components. Build them as domain libraries if they are ever
needed.
