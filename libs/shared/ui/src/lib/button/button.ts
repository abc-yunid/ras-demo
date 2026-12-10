import {
  AfterViewChecked,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'link';
export type ButtonSize = 'md' | 'sm';

const BASE =
  'inline-flex items-center justify-center gap-2 font-sans font-extrabold uppercase transition-colors duration-200 ' +
  'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'rounded-pill border-2 border-primary bg-primary text-white no-underline ' +
    'hover:border-primary-dark hover:bg-primary-dark hover:no-underline active:bg-primary-dark ' +
    'disabled:border-gray-200 disabled:bg-gray-200 disabled:text-gray-600',
  secondary:
    'rounded-pill border-2 border-primary bg-white text-primary no-underline ' +
    'hover:bg-gray-50 hover:text-primary-dark hover:no-underline active:border-primary-dark active:text-primary-dark ' +
    'disabled:border-gray-600 disabled:text-gray-600',
  link: 'bg-transparent p-0 text-primary underline hover:text-primary-dark disabled:text-gray-600',
};

/** Box size per size; the link variant only takes the text size. */
const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-12.5 px-6.25 py-2.5 text-base',
  sm: 'min-h-9 px-4 py-1 text-sm',
};
const LINK_SIZES: Record<ButtonSize, string> = {
  md: 'text-base',
  sm: 'text-sm',
};

/**
 * Pill button from the design system. Apply to a native `<button>` or `<a>` so
 * keyboard, form and link semantics stay native. See docs/COMPONENTS.md → Button.
 *
 * `aria-disabled="true"` (static, `[attr.aria-disabled]` or `[aria-disabled]`)
 * disables the host for every input: a link leaves the tab order, and a click,
 * including the one Enter fires, is cancelled before any other listener sees it.
 */
@Directive({
  selector: 'button[rasButton], a[rasButton]',
  host: { '[class]': 'classes()' },
})
export class Button implements AfterViewChecked {
  private readonly el =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** The link's own tabindex while it is parked at -1; undefined when not parked. */
  private parkedTabIndex: string | null | undefined;

  constructor() {
    // Capture phase on the host runs before RouterLink and template (click)s.
    const guard = (event: Event) => {
      if (!this.ariaDisabled()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    this.el.addEventListener('click', guard, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      this.el.removeEventListener('click', guard, { capture: true }),
    );
  }

  private ariaDisabled(): boolean {
    return this.el.getAttribute('aria-disabled') === 'true';
  }

  /**
   * The consumer's own tabindex, static or `[tabindex]`. Taken as an input so
   * a disabled link is re-enabled at the value bound now, not one read back
   * from the DOM before it was parked. `undefined` when the host has none.
   */
  readonly tabindex = input<string | number | null | undefined>(undefined);

  /**
   * Runs after every template and host binding on the host has been written,
   * so a consumer's own tabindex is never overwritten while enabled and is
   * restored when a disabled link is re-enabled. `[attr.tabindex]` bypasses
   * the input: on a link that toggles `aria-disabled`, bind `[tabindex]`.
   */
  ngAfterViewChecked(): void {
    const link = this.el.tagName === 'A';
    const current = this.el.getAttribute('tabindex');
    if (link && this.ariaDisabled()) {
      if (current === '-1') return;
      this.parkedTabIndex = current;
      this.el.setAttribute('tabindex', '-1');
      return;
    }
    const own = this.tabindex();
    if (own !== undefined) {
      this.parkedTabIndex = undefined;
      this.writeTabIndex(own === null ? null : String(own));
    } else if (this.parkedTabIndex !== undefined) {
      if (current === '-1') this.writeTabIndex(this.parkedTabIndex);
      this.parkedTabIndex = undefined;
    }
  }

  private writeTabIndex(value: string | null): void {
    if (this.el.getAttribute('tabindex') === value) return;
    if (value === null) this.el.removeAttribute('tabindex');
    else this.el.setAttribute('tabindex', value);
  }

  // A bare `rasButton` attribute arrives as '' — treated as primary.
  readonly variant = input<ButtonVariant | ''>('primary', {
    alias: 'rasButton',
  });

  /** `sm` is the compact control size used in dense UI (toolbars, drawers). */
  readonly size = input<ButtonSize>('md');

  protected readonly classes = computed(() => {
    const variant = this.variant() || 'primary';
    const size =
      variant === 'link' ? LINK_SIZES[this.size()] : SIZES[this.size()];
    return `${BASE} ${VARIANTS[variant]} ${size}`;
  });
}
