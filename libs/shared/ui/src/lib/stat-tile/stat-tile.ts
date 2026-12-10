import {
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

export type StatTileTone = 'primary' | 'attention' | 'flag' | 'error';

const BASE =
  'rounded-sm border border-gray-300 border-t-3 bg-white px-4 py-3.5 text-left transition-shadow duration-150 hover:shadow-raised';

/** Top rule per tone; brand-cyan and attention are decorative only, never text. */
const TONES: Record<StatTileTone, string> = {
  primary: 'border-t-brand-cyan',
  attention: 'border-t-attention',
  flag: 'border-t-flag',
  error: 'border-t-error',
};

const PRESSED = 'shadow-[inset_0_0_0_2px_var(--color-primary)]';

/**
 * KPI tile that toggles a filter: a native `<button>` with `aria-pressed`.
 * The consumer projects the number and the label. See docs/COMPONENTS.md → StatTile.
 */
@Directive({
  selector: 'button[rasStatTile]',
  host: {
    '[class]': 'classes()',
    '[attr.aria-pressed]': 'pressed() ? "true" : "false"',
    '[attr.type]': 'type',
  },
})
export class StatTile {
  protected readonly type =
    inject<ElementRef<HTMLButtonElement>>(
      ElementRef,
    ).nativeElement.getAttribute('type') ?? 'button';

  readonly tone = input<StatTileTone | ''>('primary', { alias: 'rasStatTile' });
  readonly pressed = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() =>
    [BASE, TONES[this.tone() || 'primary'], this.pressed() ? PRESSED : ''].join(
      ' ',
    ),
  );
}
