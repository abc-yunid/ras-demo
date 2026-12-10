import { Component, inject } from '@angular/core';
import { ToastService } from './toast-service';

const TOAST =
  'min-w-80 rounded-sm border-l-6 bg-gray-900 px-4 py-2.5 text-sm text-white shadow-overlay';

/**
 * The live region toasts are announced in. Place it once per page.
 * See docs/COMPONENTS.md → Toast.
 */
@Component({
  selector: 'ras-toast-outlet',
  template: `
    <div
      aria-live="polite"
      aria-atomic="false"
      class="pointer-events-none fixed top-25 left-6 z-40 grid gap-2"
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
}
