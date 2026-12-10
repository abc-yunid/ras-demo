import { computed, Directive, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'link';

const BASE =
  'inline-flex items-center justify-center gap-2 font-sans font-extrabold uppercase transition-colors duration-200 ' +
  'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'min-h-12.5 rounded-pill border-2 border-primary bg-primary px-6.25 py-2.5 text-base text-white no-underline ' +
    'hover:border-primary-dark hover:bg-primary-dark hover:no-underline active:bg-primary-dark ' +
    'disabled:border-gray-200 disabled:bg-gray-200 disabled:text-gray-600',
  secondary:
    'min-h-12.5 rounded-pill border-2 border-primary bg-white px-6.25 py-2.5 text-base text-primary no-underline ' +
    'hover:bg-gray-50 hover:no-underline active:border-primary-dark active:text-primary-dark ' +
    'disabled:border-gray-600 disabled:text-gray-600',
  link: 'bg-transparent p-0 text-base text-primary underline hover:text-primary-dark disabled:text-gray-600',
};

/**
 * Pill button from the design system. Apply to a native `<button>` or `<a>` so
 * keyboard, form and link semantics stay native. See docs/COMPONENTS.md → Button.
 */
@Directive({
  selector: 'button[rasButton], a[rasButton]',
  host: { '[class]': 'classes()' },
})
export class Button {
  // A bare `rasButton` attribute arrives as '' — treated as primary.
  readonly variant = input<ButtonVariant | ''>('primary', {
    alias: 'rasButton',
  });

  protected readonly classes = computed(
    () => `${BASE} ${VARIANTS[this.variant() || 'primary']}`,
  );
}
