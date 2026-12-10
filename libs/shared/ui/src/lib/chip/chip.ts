import {
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

const BASE =
  'rounded-pill border px-3.5 py-1 text-sm transition-colors duration-150';
const OFF = 'border-gray-600 bg-white text-ink hover:bg-gray-50';
const ON = 'border-primary bg-primary text-white font-semibold';

/**
 * Filter chip: a toggle on a native `<button>` with `aria-pressed`.
 * See docs/COMPONENTS.md → Chip.
 */
@Directive({
  selector: 'button[rasChip]',
  host: {
    '[class]': 'classes()',
    '[attr.aria-pressed]': 'pressed() ? "true" : "false"',
    '[attr.type]': 'type',
  },
})
export class Chip {
  /** The host's own type, else `button` so a chip never submits a form. */
  protected readonly type =
    inject<ElementRef<HTMLButtonElement>>(
      ElementRef,
    ).nativeElement.getAttribute('type') ?? 'button';

  readonly pressed = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(
    () => `${BASE} ${this.pressed() ? ON : OFF}`,
  );
}
