import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Button,
  Chip,
  Input,
  StatTile,
  StatTileTone,
  ToastService,
} from '@ras/shared/ui';
import { Notice, TicketStore } from '@ras/ticketing/data-access';
import { Filter, Priority } from '@ras/ticketing/domain';
import { AgingBuckets, TicketColumn, TicketTable } from '@ras/ticketing/ui';
import { TicketDrawerOpener } from '../open-ticket';

interface TileDef {
  filter: Filter;
  label: string;
  count: number;
  tone: StatTileTone;
}

const CHIP_LABELS: Record<Filter, string> = {
  all: 'All',
  action: 'Needs my reply',
  resolved: 'Resolved',
  urgent: 'High or urgent open',
  flagged: 'Flagged',
  unassigned: 'Unassigned',
  overdue: 'Past target age',
  escalated: 'Escalated',
};
const ESCO_CHIPS: readonly Filter[] = ['all', 'action', 'resolved'];
const COMPANY_CHIPS: readonly Filter[] = [
  'all',
  'flagged',
  'escalated',
  'unassigned',
  'overdue',
];
const ESCO_COLUMNS: readonly TicketColumn[] = [
  'id',
  'subject',
  'status',
  'escoPrio',
  'age',
  'updated',
];
const COMPANY_COLUMNS: readonly TicketColumn[] = [
  'flag',
  'id',
  'subjectEsco',
  'status',
  'coPrio',
  'assignee',
  'ageCompany',
];

/** The five list views: ESCO My tickets / Needs my reply, Company queue / Flagged / Aging. */
@Component({
  selector: 'ras-ticket-list-page',
  imports: [
    AgingBuckets,
    Button,
    Chip,
    Input,
    RouterLink,
    StatTile,
    TicketTable,
  ],
  template: `
    <div class="mb-4.5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="font-display text-h1 font-extrabold">{{ title() }}</h1>
        <p class="mt-1 text-ink-muted">{{ subtitle() }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        @if (esco()) {
          <button
            rasButton="secondary"
            size="sm"
            type="button"
            (click)="notify(store.simulateCompanyReply())"
          >
            Simulate a Company reply
          </button>
          <a rasButton size="sm" routerLink="/esco/new">+ New ticket</a>
        } @else {
          <button
            rasButton="secondary"
            size="sm"
            type="button"
            (click)="notify(store.simulateIncoming())"
          >
            Simulate an incoming ticket
          </button>
        }
      </div>
    </div>

    <div class="mb-4.5 grid grid-cols-2 gap-3.5 lg:grid-cols-5">
      @for (t of tiles(); track t.filter) {
        <button
          [rasStatTile]="t.tone"
          [pressed]="store.filter() === t.filter"
          (click)="store.toggleTile(t.filter)"
        >
          <span
            data-part="count"
            class="block font-display text-h1 font-extrabold text-ink"
            >{{ t.count }}</span
          >
          <span class="text-sm text-ink-muted">{{ t.label }}</span>
        </button>
      }
    </div>

    @if (!esco()) {
      <ras-aging-buckets
        class="mb-4.5 block"
        [stats]="store.buckets()"
        [selected]="store.bucket()"
        (bucketSelect)="store.toggleBucket($event)"
      />
    }

    <div class="mb-3.5 flex flex-wrap items-center gap-3">
      <input
        rasInput
        size="sm"
        type="search"
        class="w-full max-w-90"
        placeholder="Search by ticket, subject, ESCO or category"
        aria-label="Search tickets"
        [value]="store.q()"
        (input)="search($event)"
      />
      <div role="group" aria-label="Filter" class="flex flex-wrap gap-2">
        @for (c of chips(); track c) {
          <button
            rasChip
            [pressed]="store.filter() === c"
            (click)="store.setFilter(c)"
          >
            {{ chipLabels[c] }}
          </button>
        }
      </div>
    </div>

    <ras-ticket-table
      [rows]="store.rows()"
      [columns]="columns()"
      [sort]="store.sort()"
      [now]="store.now"
      [actionRequired]="esco()"
      (sortChange)="store.sortBy($event)"
      (rowOpen)="opener.open($event)"
      (flagToggle)="notify(store.toggleFlag($event))"
      (priorityChange)="setPriority($event.id, $event.priority)"
      (assigneeChange)="notify(store.assign($event.id, $event.assignee))"
    />
  `,
})
export class TicketListPage {
  protected readonly store = inject(TicketStore);
  protected readonly opener = inject(TicketDrawerOpener);
  private readonly toasts = inject(ToastService);

  protected readonly chipLabels = CHIP_LABELS;
  protected readonly esco = computed(() => this.store.role() === 'esco');
  protected readonly chips = computed(() =>
    this.esco() ? ESCO_CHIPS : COMPANY_CHIPS,
  );
  protected readonly columns = computed(() =>
    this.esco() ? ESCO_COLUMNS : COMPANY_COLUMNS,
  );

  protected readonly title = computed(() => {
    if (this.esco()) return 'My tickets';
    const view = this.store.view();
    return view === 'aging'
      ? 'Aging view'
      : view === 'flagged'
        ? 'Flagged for prioritization'
        : 'Work queue';
  });

  protected readonly subtitle = computed(() =>
    this.esco()
      ? 'Disputes and inquiries for Harbor Light Energy. Status updates appear here and by email.'
      : 'All ESCO disputes and inquiries. Assign, reprioritize and flag directly from the list.',
  );

  protected readonly tiles = computed<TileDef[]>(() => {
    if (this.esco()) {
      const c = this.store.escoTiles();
      return [
        {
          filter: 'all',
          label: 'Open tickets',
          count: c.open,
          tone: 'primary',
        },
        {
          filter: 'escalated',
          label: 'Escalated',
          count: c.escalated,
          tone: 'error',
        },
        {
          filter: 'action',
          label: 'Needs my reply',
          count: c.action,
          tone: 'attention',
        },
        {
          filter: 'resolved',
          label: 'Resolved',
          count: c.resolved,
          tone: 'primary',
        },
        {
          filter: 'urgent',
          label: 'High or urgent open',
          count: c.urgent,
          tone: 'flag',
        },
      ];
    }
    const c = this.store.companyTiles();
    return [
      { filter: 'all', label: 'Open', count: c.open, tone: 'primary' },
      {
        filter: 'overdue',
        label: 'Past target age',
        count: c.overdue,
        tone: 'error',
      },
      { filter: 'flagged', label: 'Flagged', count: c.flagged, tone: 'flag' },
      {
        filter: 'escalated',
        label: 'Escalated',
        count: c.escalated,
        tone: 'error',
      },
      {
        filter: 'unassigned',
        label: 'Unassigned',
        count: c.unassigned,
        tone: 'attention',
      },
    ];
  });

  protected search(event: Event): void {
    this.store.setQuery((event.target as HTMLInputElement).value);
  }

  protected setPriority(id: string, priority: Priority): void {
    this.notify(this.store.setPriority(id, priority, ''));
  }

  protected notify(notice: Notice | null): void {
    if (notice) this.toasts.show(notice.text, notice.tone ?? 'default');
  }
}
