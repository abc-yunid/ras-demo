import { DatePipe } from '@angular/common';
import { booleanAttribute, Component, input, output } from '@angular/core';
import { Button } from '@ras/shared/ui';
import { maskAccount, Ticket } from '@ras/ticketing/domain';

/** The read-only facts of a ticket; role-specific controls are projected below. */
@Component({
  selector: 'ras-ticket-facts',
  imports: [Button, DatePipe],
  template: `
    <dl class="grid gap-3 text-sm">
      <div>
        <dt class="text-xs font-semibold text-ink-muted">ESCO</dt>
        <dd>{{ ticket().esco }}</dd>
      </div>
      <div>
        <dt class="text-xs font-semibold text-ink-muted">Operating company</dt>
        <dd>{{ ticket().opco }}</dd>
      </div>
      <div>
        <dt class="text-xs font-semibold text-ink-muted">Account</dt>
        <dd class="flex items-center gap-2">
          <span data-part="account" class="font-mono text-[13px]">{{
            mask()
          }}</span>
          @if (ticket().acct) {
            <button
              rasButton="link"
              size="sm"
              type="button"
              (click)="toggleReveal.emit()"
            >
              {{ revealed() ? 'Hide' : 'Show' }}
            </button>
          }
        </dd>
      </div>
      <div>
        <dt class="text-xs font-semibold text-ink-muted">Category</dt>
        <dd>{{ ticket().cat }}</dd>
      </div>
      <div>
        <dt class="text-xs font-semibold text-ink-muted">Opened</dt>
        <dd>{{ ticket().created | date: 'MMM d, h:mm a' }}</dd>
      </div>
    </dl>
    <ng-content />
  `,
})
export class TicketFacts {
  readonly ticket = input.required<Ticket>();
  readonly revealed = input(false, { transform: booleanAttribute });
  readonly toggleReveal = output<void>();

  protected mask(): string {
    return maskAccount(this.ticket(), this.revealed());
  }
}
