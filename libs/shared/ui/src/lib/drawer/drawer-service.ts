import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentType } from '@angular/cdk/portal';
import { DOCUMENT, inject, Injectable } from '@angular/core';

export interface DrawerOptions<D> {
  data: D;
  ariaLabelledBy: string;
  /** CDK restoreFocus: true (the element focused at open) or a selector queried at close. */
  restoreFocus?: boolean | string;
}

/** Slide-in and slide-out duration; matches `duration-200` on the panel. */
export const DRAWER_SLIDE_MS = 200;
const OFFSCREEN = 'translate-x-full';

/** The part of an open drawer's DialogRef this service drives, whatever its component type. */
interface OpenDrawer {
  close(): void;
  readonly overlayRef: OverlayRef;
}

/**
 * Right-hand side sheet on CDK Dialog: focus trap, `aria-modal`, focus return.
 * Content reads its data through `inject(DIALOG_DATA)` and closes through
 * `inject(DrawerService).close()` (never `DialogRef.close()`, so the close
 * animates). See docs/COMPONENTS.md → Modal / dialog → Drawer.
 */
@Injectable({ providedIn: 'root' })
export class DrawerService {
  private readonly dialog = inject(Dialog);
  private readonly overlay = inject(Overlay);
  private readonly doc = inject(DOCUMENT);
  private ref: OpenDrawer | null = null;
  private closing = false;

  isOpen(): boolean {
    return this.ref !== null && !this.closing;
  }

  open<C, D>(
    component: ComponentType<C>,
    opts: DrawerOptions<D>,
  ): DialogRef<unknown, C> {
    this.ref?.close(); // only one drawer: replace without animation
    this.closing = false;
    const ref = this.dialog.open<unknown, D, C>(component, {
      data: opts.data,
      ariaLabelledBy: opts.ariaLabelledBy,
      role: 'dialog',
      ariaModal: true,
      disableClose: true, // Escape and backdrop are routed through close() so they animate
      autoFocus: 'first-tabbable',
      restoreFocus: opts.restoreFocus ?? true,
      width: 'min(760px, 96vw)',
      height: '100%',
      positionStrategy: this.overlay.position().global().right('0').top('0'),
      panelClass: [
        'bg-surface',
        'shadow-overlay',
        OFFSCREEN,
        'transition-transform',
        'duration-200',
        'ease-out',
        'motion-reduce:transition-none',
      ],
      // Important: CDK injects its overlay CSS (a 400ms backdrop fade) outside any layer.
      backdropClass: [
        'bg-black/50',
        'duration-200!',
        'motion-reduce:transition-none!',
      ],
    });
    this.ref = ref;
    ref.backdropClick.subscribe(() => this.close());
    ref.keydownEvents.subscribe((e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });
    ref.closed.subscribe(() => {
      if (this.ref === ref) {
        this.ref = null;
        this.closing = false;
      }
    });
    // Next frame: drop the off-screen class so the transform transitions in.
    const win = this.doc.defaultView;
    // A close() or a newer open() before that frame keeps this one off-screen.
    const reveal = () => {
      if (this.ref === ref && !this.closing)
        ref.overlayRef.removePanelClass(OFFSCREEN);
    };
    if (win?.requestAnimationFrame) win.requestAnimationFrame(reveal);
    else reveal();
    return ref;
  }

  close(): void {
    const ref = this.ref;
    if (!ref || this.closing) return;
    this.closing = true;
    ref.overlayRef.addPanelClass(OFFSCREEN);
    ref.overlayRef.detachBackdrop(); // CDK fades the backdrop out
    const reduced =
      this.doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
        .matches ?? true;
    if (reduced) ref.close();
    else setTimeout(() => ref.close(), DRAWER_SLIDE_MS); // a ref already closed by a newer open() ignores this
  }
}
