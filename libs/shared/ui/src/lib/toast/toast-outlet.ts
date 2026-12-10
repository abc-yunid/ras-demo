import { Dialog } from '@angular/cdk/dialog';
import {
  afterNextRender,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { ToastService } from './toast-service';

const TOAST =
  'min-w-80 rounded-sm border-l-6 bg-gray-900 px-4 py-2.5 text-sm text-white shadow-overlay';

type PopoverElement = HTMLElement & {
  showPopover?: () => void;
  hidePopover?: () => void;
};

/**
 * The live region toasts are announced in. Place it once per page.
 *
 * The region is moved to `<body>` as a manual popover. CDK Dialog sets
 * `aria-hidden` on every `<body>` child except live regions and popovers, so
 * toasts raised while a drawer is open are still announced, and the region is
 * re-shown after each dialog opens so it stacks above that dialog in the top
 * layer (`z-1100` covers browsers without popovers, where the overlay is 1000).
 * See docs/COMPONENTS.md → Toast.
 */
@Component({
  selector: 'ras-toast-outlet',
  template: `
    <div
      #region
      aria-live="polite"
      aria-atomic="false"
      popover="manual"
      class="pointer-events-none fixed inset-auto top-25 left-6 z-1100 m-0 grid gap-2 overflow-visible border-0 bg-transparent p-0"
    >
      @for (toast of toasts(); track toast.id) {
        <div
          class="{{ toastClass }} {{
            toast.tone === 'attention'
              ? 'border-attention'
              : 'border-brand-cyan'
          }}"
        >
          {{ toast.text }}
        </div>
      }
    </div>
  `,
})
export class ToastOutlet {
  protected readonly toasts = inject(ToastService).toasts;
  protected readonly toastClass = TOAST;
  private readonly region =
    viewChild.required<ElementRef<PopoverElement>>('region');

  constructor() {
    const doc = inject(DOCUMENT);
    afterNextRender(() => {
      const el = this.region().nativeElement;
      doc.body.appendChild(el);
      el.showPopover?.();
    });
    const sub = inject(Dialog).afterOpened.subscribe(() => {
      const el = this.region().nativeElement;
      if (el.parentElement !== doc.body) return;
      el.hidePopover?.();
      el.showPopover?.();
    });
    inject(DestroyRef).onDestroy(() => {
      sub.unsubscribe();
      const el = this.region().nativeElement;
      if (el.parentElement === doc.body) {
        el.hidePopover?.();
        el.remove();
      }
    });
  }
}
