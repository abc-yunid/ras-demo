import { DIALOG_DATA } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import {
  Badge,
  Button,
  DrawerService,
  Input,
  ProgressSteps,
  Select,
  ToastService,
} from '@ras/shared/ui';
import { Notice, TicketStore } from '@ras/ticketing/data-access';
import {
  ageLabel,
  canRequestEscalation,
  handledBy,
  isEscalated,
  isOverdue,
  Priority,
  SLA_DAYS,
  Status,
  STATUSES,
} from '@ras/ticketing/domain';
import {
  AssigneeSelect,
  EscalationBadge,
  FlagToggle,
  PriorityBadge,
  PrioritySelect,
  ReplyComposer,
  TicketFacts,
  TicketStatusBadge,
  TicketThread,
} from '@ras/ticketing/ui';
import type { TicketDrawerData } from '../open-ticket';

/**
 * The ticket detail drawer, shared by both roles. It reads the ticket as a
 * live signal, so changes made here and in the table behind show both ways.
 */
@Component({
  selector: 'ras-ticket-drawer',
  imports: [
    AssigneeSelect,
    Badge,
    Button,
    DatePipe,
    EscalationBadge,
    FlagToggle,
    Input,
    PriorityBadge,
    PrioritySelect,
    ProgressSteps,
    ReplyComposer,
    Select,
    TicketFacts,
    TicketStatusBadge,
    TicketThread,
  ],
  host: { class: 'flex h-full flex-col text-sm' },
  template: `
    @if (ticket(); as t) {
      <div class="flex items-start gap-4 border-b border-gray-300 px-6 py-4">
        <button
          type="button"
          aria-label="Close"
          class="order-last grid size-9 shrink-0 place-items-center text-h3 text-ink-muted hover:text-ink"
          (click)="drawer.close()"
        >
          ×
        </button>
        <div class="min-w-0 flex-1">
          <div
            class="font-display text-xs tracking-wider text-ink-muted uppercase"
          >
            {{ t.id }} · {{ t.type.toUpperCase() }}
          </div>
          <h2
            id="drawer-title"
            class="my-1 font-display text-h3 font-extrabold"
          >
            {{ t.subject }}
          </h2>
          <div class="flex flex-wrap items-center gap-2">
            <ras-ticket-status-badge [status]="t.status" />
            <ras-priority-badge
              [priority]="t.coPrio"
              [prefix]="company() ? 'Priority: ' : 'Company priority: '"
            />
            @if (t.coPrio !== t.escoPrio) {
              <ras-priority-badge
                [priority]="t.escoPrio"
                prefix="ESCO requested: "
              />
            }
            @if (company() && t.flagged) {
              <span rasBadge="flag">⚑ Flagged</span>
            }
            <ras-escalation-badge [ticket]="t" />
            <span
              data-part="age"
              class="text-xs font-bold {{
                overdue() ? 'text-error' : 'text-ink'
              }}"
              >Age {{ age() }}{{ overdue() ? ' · past target' : '' }}</span
            >
          </div>
        </div>
      </div>

      <div
        class="grid flex-1 gap-6 overflow-auto px-6 py-5 lg:grid-cols-[1fr_240px]"
      >
        <div class="min-w-0">
          <ras-progress-steps
            class="mb-4.5 block"
            label="Progress"
            [steps]="statuses"
            [current]="t.status"
          />
          @if (!company() && t.escalation?.escoRequest; as req) {
            <!-- Only while active (spec D-A): not beside a fresh Escalate block. -->
            @if (isEscalated(t)) {
              <p class="-mt-2 mb-4 text-xs font-semibold text-attention-ink">
                Escalation requested · {{ req.at | date: 'MMM d, h:mm a' }} ·
                Company notified in the portal and by email
              </p>
            }
          }
          <ras-ticket-thread
            [messages]="t.messages"
            [showInternal]="company()"
          />
        </div>
        <ras-ticket-facts
          [ticket]="t"
          [revealed]="store.revealed().has(t.id)"
          (toggleReveal)="store.toggleReveal(t.id)"
        >
          <div class="mt-3 grid gap-3">
            @if (company()) {
              <div>
                <label
                  for="d-assign"
                  class="mb-1 block text-xs font-semibold text-ink-muted"
                  >Assigned to</label
                >
                <ras-assignee-select
                  selectId="d-assign"
                  [value]="t.assignee"
                  (valueChange)="notify(store.assign(t.id, $event))"
                />
              </div>
              <div>
                <label
                  for="d-prio"
                  class="mb-1 block text-xs font-semibold text-ink-muted"
                  >Priority (ESCO asked {{ t.escoPrio }})</label
                >
                <ras-priority-select
                  selectId="d-prio"
                  [value]="t.coPrio"
                  (valueChange)="setPriority(t.id, $event, reasonInput)"
                />
                <label for="d-reason" class="sr-only"
                  >Reason for priority change</label
                >
                <input
                  #reasonInput
                  rasInput
                  size="sm"
                  id="d-reason"
                  class="mt-1.5 w-full"
                  placeholder="Reason, e.g. affects 40 accounts"
                />
                <p class="mt-1 text-xs text-ink-muted">
                  Target age for {{ t.coPrio }}: {{ target() }}
                  {{ target() > 1 ? 'days' : 'day' }}
                </p>
              </div>
              <div>
                <label
                  for="d-status"
                  class="mb-1 block text-xs font-semibold text-ink-muted"
                  >Status</label
                >
                <select
                  rasSelect
                  size="sm"
                  id="d-status"
                  class="w-full"
                  (change)="setStatus(t.id, $event)"
                >
                  @for (s of statuses; track s) {
                    <option [value]="s" [selected]="s === t.status">
                      {{ s }}
                    </option>
                  }
                </select>
              </div>
              @if (isEscalated(t) && t.escalation; as e) {
                <section
                  aria-labelledby="d-esc-h"
                  class="grid gap-1.5 border-t border-gray-300 pt-3"
                >
                  <span
                    id="d-esc-h"
                    class="text-xs font-semibold text-ink-muted"
                    >Escalation</span
                  >
                  <p class="text-xs text-ink-muted">
                    Escalated {{ e.at | date: 'MMM d, h:mm a' }} ·
                    {{ e.source === 'auto' ? 'auto' : 'requested by ESCO' }}
                  </p>
                  @if (e.escoRequest; as req) {
                    <p class="text-xs text-ink-muted">
                      ESCO reason: {{ req.reason }}
                    </p>
                  }
                  @if (e.ack; as ack) {
                    <p class="text-xs text-ink-muted">
                      Acknowledged by {{ ack.by }} ·
                      {{ ack.at | date: 'MMM d, h:mm a' }}
                    </p>
                  }
                  @if (e.state === 'escalated') {
                    <button
                      rasButton="secondary"
                      size="sm"
                      type="button"
                      class="justify-self-start"
                      (click)="notify(store.acknowledgeEscalation(t.id))"
                    >
                      Acknowledge
                    </button>
                  }
                  <label for="d-deesc" class="sr-only"
                    >Reason for de-escalation</label
                  >
                  <input
                    #deescInput
                    rasInput
                    size="sm"
                    id="d-deesc"
                    maxlength="200"
                    class="w-full"
                    placeholder="Reason, e.g. fix scheduled for Friday"
                  />
                  <button
                    rasButton="secondary"
                    size="sm"
                    type="button"
                    class="justify-self-start"
                    (click)="deescalate(t.id, deescInput)"
                  >
                    De-escalate
                  </button>
                </section>
              }
              <ras-flag-toggle
                long
                [ticketId]="t.id"
                [flagged]="t.flagged"
                (flagToggle)="store.toggleFlag(t.id)"
              />
            } @else {
              <div>
                <div class="text-xs font-semibold text-ink-muted">
                  Handled by
                </div>
                <div>{{ handledBy(t) }}</div>
              </div>
              <div>
                <div class="text-xs font-semibold text-ink-muted">
                  Notifications
                </div>
                <div>
                  {{ t.byEmail === false ? 'Portal' : 'Portal and email' }}
                </div>
              </div>
              @if (canRequestEscalation(t, store.now)) {
                <div class="grid gap-1.5 border-t border-gray-300 pt-3">
                  <label
                    for="d-escalate"
                    class="text-xs font-semibold text-ink-muted"
                    >Escalate</label
                  >
                  <input
                    #escalateInput
                    rasInput
                    size="sm"
                    id="d-escalate"
                    maxlength="200"
                    class="w-full"
                    placeholder="Why this needs attention now"
                    aria-label="Reason for escalation"
                  />
                  <button
                    rasButton="secondary"
                    size="sm"
                    type="button"
                    class="justify-self-start"
                    (click)="requestEscalation(t.id, escalateInput)"
                  >
                    Escalate
                  </button>
                </div>
              }
            }
          </div>
        </ras-ticket-facts>
      </div>

      <div class="border-t border-gray-300 px-6 py-4">
        <ras-reply-composer
          [role]="store.role()"
          [mode]="store.replyMode()"
          [canReopen]="!company() && t.status === 'Resolved'"
          (modeChange)="store.setReplyMode($event)"
          (send)="notify(store.send(t.id, $event))"
          (reopen)="notify(store.reopen(t.id))"
        />
      </div>
    }
  `,
})
export class TicketDrawer {
  protected readonly store = inject(TicketStore);
  protected readonly drawer = inject(DrawerService);
  private readonly toasts = inject(ToastService);
  private readonly data = inject<TicketDrawerData>(DIALOG_DATA);

  protected readonly statuses = STATUSES;
  protected readonly handledBy = handledBy;
  protected readonly isEscalated = isEscalated;
  protected readonly canRequestEscalation = canRequestEscalation;
  protected readonly ticket = this.store.ticket(this.data.id);
  protected readonly company = computed(() => this.store.role() === 'company');
  protected readonly age = computed(() => {
    const t = this.ticket();
    return t ? ageLabel(t, this.store.now) : '';
  });
  protected readonly overdue = computed(() => {
    const t = this.ticket();
    return t ? isOverdue(t, this.store.now) : false;
  });
  protected readonly target = computed(() => {
    const t = this.ticket();
    return t ? SLA_DAYS[t.coPrio] : 0;
  });

  /** Changing the select applies the reason typed beside it, then clears it. */
  protected setPriority(
    id: string,
    priority: Priority,
    reason: HTMLInputElement,
  ): void {
    const notice = this.store.setPriority(id, priority, reason.value.trim());
    if (notice) reason.value = ''; // a reason belongs to one change
    this.notify(notice);
  }

  protected setStatus(id: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as Status;
    this.notify(this.store.setStatus(id, status));
  }

  /** An empty reason only moves focus to it, as the composer's Send does. */
  protected requestEscalation(id: string, reason: HTMLInputElement): void {
    if (!reason.value.trim()) return reason.focus();
    this.notify(this.store.requestEscalation(id, reason.value));
    reason.value = '';
  }

  protected deescalate(id: string, reason: HTMLInputElement): void {
    if (!reason.value.trim()) return reason.focus();
    this.notify(this.store.deescalate(id, reason.value));
    reason.value = '';
  }

  protected notify(notice: Notice | null): void {
    if (notice) this.toasts.show(notice.text, notice.tone ?? 'default');
  }
}
