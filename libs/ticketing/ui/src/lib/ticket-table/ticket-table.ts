import { CdkTableModule } from '@angular/cdk/table';
import { DatePipe } from '@angular/common';
import { booleanAttribute, Component, input, output } from '@angular/core';
import {
  ageLabel,
  isNearTarget,
  isOpen,
  isOverdue,
  lastUpdate,
  needsEsco,
  Priority,
  SLA_DAYS,
  Sort,
  SortKey,
  Ticket,
} from '@ras/ticketing/domain';
import { AgeIndicator } from '../age-indicator/age-indicator';
import { AssigneeSelect } from '../assignee-select/assignee-select';
import { EscalationBadge } from '../escalation-badge/escalation-badge';
import { FlagToggle } from '../flag-toggle/flag-toggle';
import { PriorityBadge } from '../priority-badge/priority-badge';
import { PrioritySelect } from '../priority-select/priority-select';
import { TicketStatusBadge } from '../ticket-status-badge/ticket-status-badge';

/**
 * `subject` is the ESCO view's (meta "type · cat · opco"); `subjectEsco` the
 * Company view's "Subject · ESCO" (meta "esco · cat · opco"). `age` is the
 * plain label; `ageCompany` adds the target colouring and sub-line.
 */
export type TicketColumn =
  | 'flag'
  | 'id'
  | 'subject'
  | 'subjectEsco'
  | 'status'
  | 'escoPrio'
  | 'coPrio'
  | 'assignee'
  | 'age'
  | 'ageCompany'
  | 'updated';

const HEADERS: Record<TicketColumn, { label: string; key: SortKey }> = {
  flag: { label: 'Flag', key: 'flag' },
  id: { label: 'Ticket', key: 'id' },
  subject: { label: 'Subject', key: 'subject' },
  subjectEsco: { label: 'Subject · ESCO', key: 'subject' },
  status: { label: 'Status', key: 'status' },
  escoPrio: { label: 'My priority', key: 'escoPrio' },
  coPrio: { label: 'Priority', key: 'coPrio' },
  assignee: { label: 'Assigned to', key: 'assignee' },
  age: { label: 'Age', key: 'age' },
  ageCompany: { label: 'Age', key: 'age' },
  updated: { label: 'Last update', key: 'updated' },
};

const STRIPE = 'shadow-[inset_4px_0_0_var(--color-attention)]';

/** The dense ticket list on CDK table: sortable headers, focusable rows, inline controls. */
@Component({
  selector: 'ras-ticket-table',
  imports: [
    CdkTableModule,
    DatePipe,
    AgeIndicator,
    AssigneeSelect,
    EscalationBadge,
    FlagToggle,
    PriorityBadge,
    PrioritySelect,
    TicketStatusBadge,
  ],
  template: `
    <div class="overflow-auto rounded-sm border border-gray-300 bg-white">
      <table
        cdk-table
        [dataSource]="rows()"
        [trackBy]="trackById"
        class="w-full border-collapse"
      >
        <caption class="sr-only">
          Tickets
        </caption>
        @for (col of allColumns; track col) {
          <ng-container [cdkColumnDef]="col">
            <th
              cdk-header-cell
              *cdkHeaderCellDef
              scope="col"
              class="border-b border-gray-300 bg-gray-50 px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap text-ink-muted uppercase"
              [attr.aria-sort]="ariaSort(col)"
            >
              <button
                type="button"
                class="uppercase hover:text-ink"
                (click)="sortChange.emit(headers[col].key)"
              >
                {{ headers[col].label }}{{ arrow(col) }}
              </button>
            </th>
            <td
              cdk-cell
              *cdkCellDef="let t"
              class="border-b border-gray-300 px-3 py-2.5 align-top text-sm"
            >
              @switch (col) {
                @case ('flag') {
                  <ras-flag-toggle
                    [ticketId]="t.id"
                    [flagged]="t.flagged"
                    (flagToggle)="flagToggle.emit(t.id)"
                  />
                }
                @case ('id') {
                  <b class="whitespace-nowrap">{{ t.id }}</b>
                }
                @case ('subject') {
                  <div class="font-semibold">{{ t.subject }}</div>
                  <div class="text-xs text-ink-muted">
                    {{ t.type }} · {{ t.cat }} · {{ t.opco }}
                  </div>
                }
                @case ('subjectEsco') {
                  <div class="font-semibold">{{ t.subject }}</div>
                  <div class="text-xs text-ink-muted">
                    {{ t.esco }} · {{ t.cat }} · {{ t.opco }}
                  </div>
                }
                @case ('status') {
                  <div class="grid justify-items-start gap-1">
                    <ras-ticket-status-badge [status]="t.status" />
                    <ras-escalation-badge [ticket]="t" />
                    @if (actionRequired() && needsEsco(t)) {
                      <div class="text-xs text-attention-ink">
                        Action required
                      </div>
                    }
                  </div>
                }
                @case ('escoPrio') {
                  <ras-priority-badge [priority]="t.escoPrio" />
                }
                @case ('coPrio') {
                  <ras-priority-select
                    [value]="t.coPrio"
                    [ariaLabel]="'Priority for ' + t.id"
                    (valueChange)="
                      priorityChange.emit({ id: t.id, priority: $event })
                    "
                  />
                  @if (t.coPrio !== t.escoPrio) {
                    <div class="mt-0.5 text-xs text-ink-muted">
                      ESCO asked: {{ t.escoPrio }}
                    </div>
                  }
                }
                @case ('assignee') {
                  <ras-assignee-select
                    [value]="t.assignee"
                    [ariaLabel]="'Assignee for ' + t.id"
                    (valueChange)="
                      assigneeChange.emit({ id: t.id, assignee: $event })
                    "
                  />
                }
                @case ('age') {
                  <ras-age-indicator [label]="ageLabel(t, now())" />
                }
                @case ('ageCompany') {
                  <ras-age-indicator
                    [label]="ageLabel(t, now())"
                    [overdue]="isOverdue(t, now())"
                    [near]="isNearTarget(t, now())"
                    [sub]="ageSub(t)"
                  />
                }
                @case ('updated') {
                  <span class="whitespace-nowrap">{{
                    lastUpdate(t) | date: 'MMM d, h:mm a'
                  }}</span>
                }
              }
            </td>
          </ng-container>
        }
        <tr cdk-header-row *cdkHeaderRowDef="columns(); sticky: true"></tr>
        <tr
          cdk-row
          *cdkRowDef="let t; columns: columns()"
          tabindex="0"
          [attr.data-ticket-id]="t.id"
          [attr.aria-label]="t.id + ', ' + t.subject + ', ' + t.status"
          class="cursor-pointer transition-colors duration-150 hover:bg-primary-50 {{
            actionRequired() && needsEsco(t) ? stripe : ''
          }}"
          (click)="rowOpen.emit(t.id)"
          (keydown.enter)="onEnter($event, t.id)"
        ></tr>
        <tr *cdkNoDataRow>
          <td
            [attr.colspan]="columns().length"
            class="px-3 py-8 text-center text-sm text-ink-muted"
          >
            No tickets match these filters.
          </td>
        </tr>
      </table>
    </div>
  `,
})
export class TicketTable {
  readonly rows = input.required<readonly Ticket[]>();
  readonly columns = input.required<readonly TicketColumn[]>();
  readonly sort = input.required<Sort>();
  readonly now = input.required<number>();
  /** Awaiting ESCO rows need the viewer's action: stripe and "Action required" (ESCO view). */
  readonly actionRequired = input(false, { transform: booleanAttribute });

  readonly sortChange = output<SortKey>();
  readonly rowOpen = output<string>();
  readonly flagToggle = output<string>();
  readonly priorityChange = output<{ id: string; priority: Priority }>();
  readonly assigneeChange = output<{ id: string; assignee: string }>();

  protected readonly allColumns = Object.keys(HEADERS) as TicketColumn[];
  protected readonly headers = HEADERS;
  protected readonly stripe = STRIPE;
  protected readonly ageLabel = ageLabel;
  protected readonly isOverdue = isOverdue;
  protected readonly isNearTarget = isNearTarget;
  protected readonly needsEsco = needsEsco;
  protected readonly lastUpdate = lastUpdate;
  /** Store actions replace the ticket object; keep its row (and focus) by id. */
  protected readonly trackById = (_: number, t: Ticket): string => t.id;

  protected ariaSort(col: TicketColumn): 'ascending' | 'descending' | 'none' {
    const s = this.sort();
    if (s.key !== HEADERS[col].key) return 'none';
    return s.dir > 0 ? 'ascending' : 'descending';
  }

  protected arrow(col: TicketColumn): string {
    const s = this.sort();
    if (s.key !== HEADERS[col].key) return '';
    return s.dir > 0 ? ' ↑' : ' ↓';
  }

  protected ageSub(t: Ticket): string {
    const target = SLA_DAYS[t.coPrio];
    if (isOverdue(t, this.now())) return `Past ${target}d target`;
    return isOpen(t) ? `Target ${target}d` : 'Closed';
  }

  /** Enter opens the row only when the row itself has focus, not a control inside it. */
  protected onEnter(event: Event, id: string): void {
    if (event.target === event.currentTarget) this.rowOpen.emit(id);
  }
}
