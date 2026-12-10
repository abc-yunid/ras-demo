import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import {
  ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  RouterOutlet,
} from '@angular/router';
import { AppHeader, DrawerService, ToastOutlet } from '@ras/shared/ui';
import { TicketStore } from '@ras/ticketing/data-access';
import { HeaderControls } from '../header-controls/header-controls';
import { SideNav } from '../side-nav/side-nav';
import { TicketingRouteData } from '../ticketing.routes';

function deepest(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return route.firstChild ? deepest(route.firstChild) : route;
}

/**
 * The ticketing layout. On every navigation it applies the route's role and
 * view to the store (the prototype's go() / setRole()), closes the drawer on
 * a role change and focuses main, except on the first load so the skip link
 * stays the first Tab stop.
 */
@Component({
  selector: 'ras-ticketing-page',
  imports: [AppHeader, HeaderControls, RouterOutlet, SideNav, ToastOutlet],
  host: { class: 'block' },
  template: `
    <ras-app-header
      logoSrc="/brand/conedison-logo.png"
      wordmark="conEdison"
      product="Retail Access Portal"
    >
      <ras-ticketing-header-controls />
    </ras-app-header>
    <div
      class="grid min-h-[calc(100vh-95px)] bg-gray-100 text-sm lg:grid-cols-[220px_1fr]"
    >
      <ras-ticketing-side-nav
        class="hidden border-r border-gray-300 bg-white lg:block"
      />
      <main #main id="main" tabindex="-1" class="min-w-0 px-7 pt-6 pb-12">
        <router-outlet />
      </main>
    </div>
    <ras-toast-outlet />
  `,
})
export class TicketingPage {
  private readonly store = inject(TicketStore);
  private readonly drawer = inject(DrawerService);
  private readonly router = inject(Router);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private navigations = 0;

  constructor() {
    const sub = this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) this.applyRoute();
    });
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  }

  private applyRoute(): void {
    const data = deepest(this.router.routerState.snapshot.root).data as
      Partial<TicketingRouteData> | undefined;
    if (!data?.role || !data.view) return;
    const before = this.store.role();
    this.store.enter(data.role, data.view);
    if (before !== data.role && this.drawer.isOpen()) this.drawer.close();
    if (this.navigations++ > 0) this.main().nativeElement.focus();
  }
}
