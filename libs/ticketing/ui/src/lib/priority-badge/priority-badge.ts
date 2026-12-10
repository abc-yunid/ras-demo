import { Component, computed, input } from '@angular/core';
import { Badge, BadgeTone } from '@ras/shared/ui';
import { Priority } from '@ras/ticketing/domain';

const TONES: Record<Priority, BadgeTone> = {
  Urgent: 'error',
  High: 'attention',
  Medium: 'primary',
  Low: 'neutral',
};

/** A priority as a square badge, with an optional label prefix. */
@Component({
  selector: 'ras-priority-badge',
  imports: [Badge],
  template: `<span [rasBadge]="tone()" shape="square"
    >{{ prefix() }}{{ priority() }}</span
  >`,
})
export class PriorityBadge {
  readonly priority = input.required<Priority>();
  readonly prefix = input('');
  protected readonly tone = computed(() => TONES[this.priority()]);
}
