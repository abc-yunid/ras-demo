import { Component, computed, input } from '@angular/core';
import { Badge, BadgeTone } from '@ras/shared/ui';
import { Status } from '@ras/ticketing/domain';

const TONES: Record<Status, BadgeTone> = {
  New: 'primary',
  'In progress': 'primary-solid',
  'Awaiting ESCO': 'attention',
  Resolved: 'success',
  Closed: 'neutral',
};

/** A ticket status as a dotted pill badge. */
@Component({
  selector: 'ras-ticket-status-badge',
  imports: [Badge],
  template: `<span [rasBadge]="tone()" dot>{{ status() }}</span>`,
})
export class TicketStatusBadge {
  readonly status = input.required<Status>();
  protected readonly tone = computed(() => TONES[this.status()]);
}
