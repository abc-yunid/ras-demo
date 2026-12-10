import { Injectable, Signal, signal } from '@angular/core';

export type ToastTone = 'default' | 'attention';

export interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

/** How long a toast stays, in milliseconds. */
export const TOAST_MS = 4500;

/**
 * App-wide toasts. Render them once with `<ras-toast-outlet>`.
 * See docs/COMPONENTS.md → Toast.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly list = signal<readonly Toast[]>([]);
  private nextId = 1;

  readonly toasts: Signal<readonly Toast[]> = this.list.asReadonly();

  show(text: string, tone: ToastTone = 'default'): void {
    const id = this.nextId++;
    this.list.update((ts) => [...ts, { id, text, tone }]);
    setTimeout(
      () => this.list.update((ts) => ts.filter((t) => t.id !== id)),
      TOAST_MS,
    );
  }
}
