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

| Component                                                     | Status                                                                                                                                                          | Built on                              |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| [Button](#button)                                             | ✅ **Built**: `Button` (`button[rasButton]`, `a[rasButton]`), sizes `md` / `sm`                                                                                 | native `<button>`/`<a>`               |
| [Text input / select / textarea](#text-input-select-textarea) | ✅ **Built**: `Input` (`input[rasInput]`, `textarea[rasInput]`), `Select` (`select[rasSelect]`), `FormField` (`ras-field`), sizes `md` / `sm` (`CONTROL_SIZES`) | native + `ReactiveForms`              |
| [Checkbox / radio / switch](#checkbox-radio-switch)           | ✅ **Built**: `RadioTile` (`label[rasRadioTile]`). Checkbox, radio and switch styling planned                                                                   | native inputs                         |
| [Badge](#badge)                                               | ✅ **Built**: `Badge` (`span[rasBadge]`)                                                                                                                        | plain markup                          |
| [Chip](#chip)                                                 | ✅ **Built**: `Chip` (`button[rasChip]`)                                                                                                                        | native `<button>`                     |
| [StatTile](#stattile)                                         | ✅ **Built**: `StatTile` (`button[rasStatTile]`)                                                                                                                | native `<button>`                     |
| [SegmentedControl](#segmentedcontrol)                         | ✅ **Built**: `SegmentedControl` (`ras-segmented`)                                                                                                              | native buttons                        |
| [ProgressSteps](#progresssteps)                               | ✅ **Built**: `ProgressSteps` (`ras-progress-steps`)                                                                                                            | `<ol>`                                |
| [Toast](#toast)                                               | ✅ **Built**: `ToastService`, `ToastOutlet` (`ras-toast-outlet`)                                                                                                | signal list + `aria-live` region      |
| [AppHeader](#appheader)                                       | ✅ **Built**: `AppHeader` (`ras-app-header`)                                                                                                                    | `RouterLink`                          |
| [Alert banner](#alert-banner)                                 | Planned                                                                                                                                                         | `@angular/cdk/a11y` `LiveAnnouncer`   |
| [Card](#card)                                                 | Planned                                                                                                                                                         | plain markup                          |
| [Modal / dialog](#modal-dialog)                               | ✅ **Built** (side sheet only): `DrawerService`. Centred modal planned                                                                                          | `@angular/cdk/dialog`                 |
| [Tabs](#tabs)                                                 | Planned                                                                                                                                                         | `@angular/cdk/a11y` `FocusKeyManager` |
| [Accordion](#accordion)                                       | Planned                                                                                                                                                         | `@angular/cdk/accordion`              |
| [Data table](#data-table)                                     | Dense variant built in `@ras/ticketing/ui` (`TicketTable`); no shared table yet                                                                                 | `@angular/cdk/table`                  |
| [Pagination](#pagination)                                     | Planned                                                                                                                                                         | native buttons                        |
| [Header / navigation](#header-navigation)                     | Brand block built as [AppHeader](#appheader); menus planned                                                                                                     | `@angular/cdk/overlay` (menus)        |
| [Footer](#footer)                                             | Planned (removed from the shell in SW-5)                                                                                                                        | plain markup                          |
| [Tooltip](#tooltip)                                           | Planned                                                                                                                                                         | `@angular/cdk/overlay`                |
| [Spinner](#spinner)                                           | Planned                                                                                                                                                         | plain markup + `aria-busy`            |

**Dense application surfaces (SW-5 spec D6).** Ticketing screens are data-dense. There, tiles,
cards, the table wrapper, thread messages, toasts, radio tiles and `sm` controls use
`rounded-sm` (4px) instead of square corners, and the page base text is `text-sm`. Buttons,
chips, segmented controls and badges stay `rounded-pill`; drawer panels, headers, side navs and
`md` underline inputs stay square. See DESIGN_SYSTEM → Radius.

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

| Size           | Look                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| `md` (default) | 50px min-height, 25px padding, `text-base`                                                                   |
| `sm`           | `min-h-9 px-4 py-1 text-sm`: compact actions in toolbars, drawers and composers. `link` only takes `text-sm` |

```html
<button rasButton size="sm" type="button">Send</button> <button rasButton="secondary" size="sm" type="button">Reopen</button>
```

Planned additions, on demand: a high-emphasis variant (60px, Lexend 18 / 800, full width up to 440px), and an icon-only circle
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

```html
<ras-field #subject="rasField" label="Subject" for="nt-subject" [error]="errors().subject">
  <input rasInput id="nt-subject" formControlName="subject" maxlength="120" [attr.aria-invalid]="errors().subject ? 'true' : null" [attr.aria-describedby]="subject.describedBy()" />
</ras-field>

<select rasSelect size="sm" aria-label="Status">
  …
</select>
<input rasInput size="sm" type="search" aria-label="Search tickets" />
```

```ts
import { FormField, Input, Select } from '@ras/shared/ui';
```

**Anatomy:** a **static label above the field** (no floating label), the control, an optional
hint, then the error. `FormField` renders the label (`for`), the hint (`id="<for>-hint"`) and
the error (`id="<for>-error"`, only while set). It never touches the control: bind
`aria-invalid` and `[attr.aria-describedby]="field.describedBy()"` (error id first, then the
hint id) through an `exportAs: 'rasField'` reference. `hintId()` and `errorId()` are exposed too.

| Size           | Look                                                                                                    | Use                                       |
| -------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `md` (default) | `w-full`, square, no box, 2px `gray-600` bottom underline, `px-3 py-2.5 text-base`. Textarea `min-h-28` | Forms (New ticket)                        |
| `sm`           | Compact boxed control: `h-9 rounded-sm border border-gray-600 px-2 text-sm`. Textarea `min-h-17.5 py-2` | Table cells, toolbar search, drawer facts |

| State    | Treatment                                                                                                                        |
| -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Default  | `gray-600` underline (`md`) or border (`sm`), `ink` value                                                                        |
| Focus    | Global focus ring                                                                                                                |
| Error    | `aria-invalid="true"`: `error` border; `md` also tints the field `error-bg`. Message `text-sm font-semibold text-error` on white |
| Disabled | `opacity-50`                                                                                                                     |

**Accessibility:**

- Link errors with `aria-describedby` and set `aria-invalid="true"`.
- On submit, move focus to the first invalid field.
- Error text sits on white, not on `error-bg` (contrast).
- An `sm` control without a visible label takes an `aria-label`.

---

## Checkbox, radio, switch

| Control       | Anatomy                                                                                              | Checked                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Checkbox      | Square, 2px `gray-600` border                                                                        | `success` fill, white check                                                |
| Checkbox tile | Bordered tile (2px, padding 20px 25px) wrapping a checkbox and text                                  | Same as checkbox                                                           |
| Radio         | 50px circle hit area, 2px `gray-600` ring                                                            | `success` ring and inner dot                                               |
| Switch        | 55×30px track (48px wide at < `sm`), `rounded-[20px]`, 2px `gray-600` border                         | `success` border and knob                                                  |
| Radio tile ✅ | `label[rasRadioTile]` wrapping a native radio: `rounded-sm border border-gray-600 px-3 py-2 text-sm` | `border-primary bg-primary-50 text-primary-dark` through `has-[:checked]:` |

```html
<fieldset>
  <legend>Type</legend>
  <label rasRadioTile><input type="radio" formControlName="type" value="Dispute" /> Dispute</label>
  <label rasRadioTile><input type="radio" formControlName="type" value="Inquiry" /> Inquiry</label>
</fieldset>
```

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

### Drawer (side sheet) ✅ Built

`DrawerService.open(Component, { data, ariaLabelledBy, restoreFocus? })` opens a right-hand,
full-height sheet `min(760px, 96vw)` wide: panel `bg-surface shadow-overlay`, square, backdrop
`bg-black/50`. The content reads `data` with `inject(DIALOG_DATA)` and closes with
`inject(DrawerService).close()`, never `DialogRef.close()`, so the close animates.

```ts
const ref = drawer.open(TicketDrawer, {
  data: { id },
  ariaLabelledBy: 'drawer-title',
  restoreFocus: `tr[data-ticket-id="${id}"]`,
});
// A newer open() replaces this drawer: only the current one clears state.
ref.closed.subscribe(() => {
  if (current === ref) store.close();
});
```

- **Motion:** slides in and out over 200ms (`DRAWER_SLIDE_MS`); the backdrop fades over the
  same time. Escape, a backdrop click and `close()` all animate. Under
  `prefers-reduced-motion: reduce` both happen at once.
- **One at a time:** a second `open()` replaces the first without animation; `close()` while
  closing is a no-op; an `open()` during a slide-out stays open.
- **Accessibility:** CDK gives the focus trap, `role="dialog"`, `aria-modal` and focus return
  (to the opener, or to the `restoreFocus` selector). The first tabbable element (the ×
  button, `aria-label="Close"`) receives focus.
- CDK injects its overlay CSS unlayered at runtime, so importing
  `@angular/cdk/overlay-prebuilt.css` into a layer does not make utilities win. A utility that
  must override CDK needs Tailwind's `!` modifier, as the backdrop's `duration-200!` and
  `motion-reduce:transition-none!` do.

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

**Dense variant (application screens, SW-5):**

- `text-sm` cells, header `bg-gray-50 text-xs font-semibold uppercase text-ink-muted`,
  `gray-300` row rules, wrapper `overflow-auto rounded-sm border border-gray-300 bg-white`.
  The header row is `sticky`, but the wrapper is its scroll container, so it pins only when
  the wrapper has a bounded height; the ticket table leaves it unbounded, as the prototype does.
- Screen-reader caption (`sr-only`). Each sortable `th` holds a button with ` ↑`/` ↓` and
  `aria-sort`.
- Rows that open a detail are `tabindex="0"` with an `aria-label`, open on click and Enter,
  hover `bg-primary-50`. Interactive cells (selects, toggles) stop propagation.
- Built as `TicketTable` in `@ras/ticketing/ui`; promote it when a second domain needs one.

**Mobile data table (the EDS standard pattern, from the case study):**

- A solid `bg-primary` header row with white labels.
- Each row is collapsed by default and shows: the record ID as a `primary` link, a
  [badge](#badge), and a chevron.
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

## Badge

**Usage:** a status or label, always with text; colour is never the only signal.

```html
<span rasBadge="attention" dot>Awaiting ESCO</span> <span rasBadge="error" shape="square">Urgent</span>
```

| Input             | Values                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| `rasBadge` (tone) | `primary` · `primary-solid` · `attention` · `success` · `error` · `flag` · `neutral` (bare attribute) |
| `shape`           | `pill` (default, `rounded-pill px-2.5`) · `square` (`rounded-sm px-2`, priorities)                    |
| `dot`             | boolean: a 7px current-colour dot before the text                                                     |

| Tone            | Look                                            | Contrast            |
| --------------- | ----------------------------------------------- | ------------------- |
| `primary`       | `bg-primary-50 text-primary-dark`               | 6.31:1              |
| `primary-solid` | `bg-primary-100 text-primary-dark`              | 5.58:1              |
| `attention`     | `bg-attention-50 text-attention-ink`            | 7.30:1              |
| `success`       | outlined: white, `success` border and text      | 4.61:1              |
| `error`         | outlined: white, `error` border and text        | 4.60:1              |
| `flag`          | `bg-flag-50 text-flag border-flag-border`, bold | 4.55:1 (weight 700) |
| `neutral`       | `bg-gray-100 text-ink-muted`                    | 5.27:1              |

Base: `inline-flex items-center gap-1.5 whitespace-nowrap border text-xs font-bold`.

---

## Chip

**Usage:** a filter toggle in a group. `button[rasChip]` with `[pressed]`.

```html
<div role="group" aria-label="Filter">
  <button rasChip [pressed]="filter() === 'all'" (click)="setFilter('all')">All</button>
</div>
```

- Look: `rounded-pill border border-gray-600 bg-white px-3.5 py-1 text-sm`; pressed
  `border-primary bg-primary text-white font-semibold`. Colour transitions over 150ms.
- **Accessibility:** `aria-pressed="true|false"`; `type="button"` unless the host sets one;
  wrap the set in `role="group"` with an `aria-label`.

---

## StatTile

**Usage:** a KPI that toggles a filter. `button[rasStatTile]` with a tone and `[pressed]`; the
consumer projects the number and the label.

```html
<button rasStatTile="attention" [pressed]="filter() === 'action'" (click)="toggle('action')">
  <span class="block font-display text-h1 font-extrabold">1</span>
  <span class="text-sm text-ink-muted">Needs my reply</span>
</button>
```

- Look: `rounded-sm border border-gray-300 border-t-3 bg-white px-4 py-3.5`, top rule per tone:
  `primary` → `brand-cyan`, `attention`, `flag`, `error` (decorative). Pressed: a 2px inset
  `primary` ring. Shadow transitions over 150ms.
- **Accessibility:** native button, `aria-pressed`, `type="button"` by default.

---

## SegmentedControl

**Usage:** pick one of two to four options: the role toggle, the reply/note switch.

```html
<ras-segmented label="View as" [options]="roles" [(value)]="role" /> <ras-segmented label="Message type" tone="neutral" [options]="modes" [(value)]="mode" />
```

- API: `options: { value; label }[]` (required), `value` (`model`, required), `label`
  (required), `tone: 'primary' | 'neutral'`.
- Look: `rounded-pill` group, `border-2 border-primary` (neutral: `border border-gray-600`);
  pressed segment `bg-primary text-white`.
- **Accessibility:** `role="group"` with `aria-label`; each option is a native
  `<button type="button">` with `aria-pressed`, all in the tab order.

---

## ProgressSteps

**Usage:** where a record stands in a fixed sequence.

```html
<ras-progress-steps label="Progress" [steps]="statuses" [current]="ticket.status" />
```

- Look: steps before `current` have a `brand-cyan` dot and connector; the current step is
  `text-primary-dark font-bold` with a `primary-dark` dot and a `primary-100` halo; later
  steps are `gray-300` / `ink-muted`.
- **Accessibility:** an `<ol>` with `aria-label`; the current `li` has `aria-current="step"`;
  dots and connectors are `aria-hidden` spans.

---

## Toast

**Usage:** a short confirmation after an action. Not for errors that need action.

```ts
inject(ToastService).show('Reply sent in the portal.');
inject(ToastService).show('Update: RA-10479 needs your reply.', 'attention');
```

```html
<ras-toast-outlet />
```

- Each toast stays 4.5s (`TOAST_MS`) and is removed on its own timer.
- Look: fixed top-left stack, `min-w-80 rounded-sm bg-gray-900 text-sm text-white
shadow-overlay`, 6px left border `brand-cyan` (`attention` tone: `attention`).
- **Accessibility:** the outlet is an `aria-live="polite"` region that exists before any toast,
  so each one is announced. Place one outlet per page.
- **Over dialogs:** the region moves itself to `<body>` as a `popover="manual"`, so CDK Dialog
  does not `aria-hide` it, and re-shows after each dialog opens so it stacks above the drawer.

---

## AppHeader

**Usage:** the application header.

```html
<ras-app-header logoSrc="/brand/conedison-logo.png" wordmark="conEdison" product="Retail Access Portal">
  <!-- right-hand controls -->
</ras-app-header>
```

- Look: white, `min-h-15`, 3px `brand-cyan` bottom rule. Logo `h-8.5`, wordmark
  `font-display text-2xl font-extrabold text-primary-dark` (AA text, not `brand-cyan`),
  product name after a `gray-300` divider. A spacer pushes the projected content right.
- **Accessibility:** a `<header>`; the brand is one home link (`homeLink`, default `/`)
  labelled "{wordmark} {product} home", with the logo `alt=""`.

---

## Pagination

- Items are 75×75px (`size-18.75`), Lexend 20 / 800.
- Links: `bg-surface text-primary`.
- Current page: `border-2 border-primary` with `aria-current="page"`.
- Compact form for mobile and tables: first / prev, "Page **n** of N", next / last.
- Wrap it in `nav aria-label="Pagination"`.

---

## Header / navigation

The brand block is extracted as [AppHeader](#appheader) (SW-5). The menus and utility bar
below are still patterns, not components.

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

The **skip link** comes first in the DOM (in the shell). It focuses `#main` from a click
handler, because `href="#main"` resolves against `<base href="/">` on child routes.

---

## Footer

**Primary footer:**

- `bg-canvas` with a 1px `gray-600` top border.
- Column heads Lexend 16 / 800.
- Links `text-xs font-semibold text-ink`, black on hover.
- Columns collapse to an accordion below `md`.

**Secondary/legal footer:** `bg-gray-900`, white 12px links and disclaimer. The shell
dropped its footer in SW-5; use this one when a footer returns.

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
