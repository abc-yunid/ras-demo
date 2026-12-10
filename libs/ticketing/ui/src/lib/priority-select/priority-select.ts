import { Component, input, output } from '@angular/core';
import { Select } from '@ras/shared/ui';
import { PRIORITIES, Priority } from '@ras/ticketing/domain';

/** The four priorities in a compact select that keeps its clicks and Enter out of the row; Escape still reaches the drawer. */
@Component({
  selector: 'ras-priority-select',
  imports: [Select],
  template: `
    <select
      rasSelect
      size="sm"
      [attr.aria-label]="ariaLabel()"
      [attr.id]="selectId()"
      (change)="pick($event)"
      (click)="$event.stopPropagation()"
      (keydown.enter)="$event.stopPropagation()"
    >
      @for (p of priorities; track p) {
        <option [value]="p" [selected]="p === value()">{{ p }}</option>
      }
    </select>
  `,
})
export class PrioritySelect {
  readonly value = input.required<Priority>();
  readonly ariaLabel = input<string | null>(null);
  readonly selectId = input<string | null>(null);
  readonly valueChange = output<Priority>();

  protected readonly priorities = PRIORITIES;

  protected pick(event: Event): void {
    this.valueChange.emit(
      (event.target as HTMLSelectElement).value as Priority,
    );
  }
}
