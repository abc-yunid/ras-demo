import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TicketStore } from '@ras/ticketing/data-access';
import { Role, View } from '@ras/ticketing/domain';

interface NavItem {
  label: string;
  link: string;
  view: View;
  count: number | null;
  hot: boolean;
}

const IDLE =
  'flex items-center justify-between border-l-4 border-l-transparent px-5 py-2.5 text-sm text-ink no-underline hover:bg-gray-50 hover:no-underline';
const CURRENT =
  'flex items-center justify-between border-l-4 border-l-brand-cyan bg-primary-50 px-5 py-2.5 text-sm font-semibold text-primary-dark no-underline hover:no-underline';

/** The role's views with live counts. The current item is `aria-current="page"`. */
@Component({
  selector: 'ras-ticketing-side-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav aria-label="Ticketing" class="py-5">
      <h2
        class="mx-5 mb-2 font-display text-xs font-semibold tracking-wider text-ink-muted uppercase"
      >
        {{ heading() }}
      </h2>
      @for (item of items(); track item.link) {
        <a
          [routerLink]="item.link"
          routerLinkActive
          #rla="routerLinkActive"
          [routerLinkActiveOptions]="{ exact: true }"
          ariaCurrentWhenActive="page"
          [class]="rla.isActive ? current : idle"
          (click)="rla.isActive && reenter(item.view)"
        >
          <span>{{ item.label }}</span>
          @if (item.count !== null) {
            <span
              data-part="count"
              class="rounded-pill px-2 text-xs {{
                item.hot && item.count
                  ? 'bg-attention-50 font-bold text-attention-ink'
                  : 'bg-gray-100 text-ink-muted'
              }}"
              >{{ item.count }}</span
            >
          }
        </a>
      }
    </nav>
  `,
})
export class SideNav {
  private readonly store = inject(TicketStore);
  protected readonly idle = IDLE;
  protected readonly current = CURRENT;

  protected readonly heading = computed(() =>
    this.store.role() === 'esco' ? 'ESCO ticketing' : 'Retail Choice',
  );

  protected readonly items = computed<NavItem[]>(() => {
    const c = this.store.navCounts();
    return this.store.role() === 'esco'
      ? [
          {
            label: 'My tickets',
            link: '/esco/tickets',
            view: 'mine',
            count: c.open,
            hot: false,
          },
          {
            label: 'New ticket',
            link: '/esco/new',
            view: 'new',
            count: null,
            hot: false,
          },
          {
            label: 'Needs my reply',
            link: '/esco/needs-reply',
            view: 'action',
            count: c.action,
            hot: true,
          },
        ]
      : [
          {
            label: 'Work queue',
            link: '/company/queue',
            view: 'queue',
            count: c.open,
            hot: false,
          },
          {
            label: 'Flagged',
            link: '/company/flagged',
            view: 'flagged',
            count: c.flaggedOpen,
            hot: true,
          },
          {
            label: 'Aging view',
            link: '/company/aging',
            view: 'aging',
            count: c.overdue,
            hot: true,
          },
        ];
  });

  /** The router ignores a click on the current URL; the prototype's go() still resets. */
  protected reenter(view: View): void {
    const role: Role = this.store.role();
    this.store.enter(role, view);
    document.getElementById('main')?.focus();
  }
}
