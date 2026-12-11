import { Component, computed, input } from '@angular/core';
import { Badge } from '@ras/shared/ui';
import { isEscalated, Ticket } from '@ras/ticketing/domain';

/** "▲ Escalated" for an open escalated ticket; neutral once acknowledged; nothing otherwise. */
@Component({
  selector: 'ras-escalation-badge',
  imports: [Badge],
  // No box of its own: when nothing renders, a grid or flex parent sees no item and adds no gap.
  host: { class: 'contents' },
  template: `
    @if (state(); as s) {
      @if (s === 'acknowledged') {
        <span rasBadge="neutral">▲ Escalated · acknowledged</span>
      } @else {
        <span rasBadge="error">▲ Escalated</span>
      }
    }
  `,
})
export class EscalationBadge {
  readonly ticket = input.required<Ticket>();
  protected readonly state = computed(() => {
    const t = this.ticket();
    return isEscalated(t) ? t.escalation?.state : undefined;
  });
}
