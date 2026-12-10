import { Component, input, output } from '@angular/core';
import { Select } from '@ras/shared/ui';
import { GROUPS, PEOPLE } from '@ras/ticketing/domain';

/** Unassigned, people and groups in a compact select that keeps its clicks and Enter out of the row; Escape still reaches the drawer. */
@Component({
  selector: 'ras-assignee-select',
  imports: [Select],
  template: `
    <select
      rasSelect
      size="sm"
      class="max-w-55"
      [attr.aria-label]="ariaLabel()"
      [attr.id]="selectId()"
      (change)="pick($event)"
      (click)="$event.stopPropagation()"
      (keydown.enter)="$event.stopPropagation()"
    >
      <option value="" [selected]="value() === ''">Unassigned</option>
      <optgroup label="People">
        @for (p of people; track p) {
          <option
            [value]="'person:' + p"
            [selected]="value() === 'person:' + p"
          >
            {{ p }}
          </option>
        }
      </optgroup>
      <optgroup label="Groups and business owners">
        @for (g of groups; track g) {
          <option [value]="'group:' + g" [selected]="value() === 'group:' + g">
            {{ g }}
          </option>
        }
      </optgroup>
    </select>
  `,
})
export class AssigneeSelect {
  readonly value = input.required<string>();
  readonly ariaLabel = input<string | null>(null);
  readonly selectId = input<string | null>(null);
  readonly valueChange = output<string>();

  protected readonly people = PEOPLE;
  protected readonly groups = GROUPS;

  protected pick(event: Event): void {
    this.valueChange.emit((event.target as HTMLSelectElement).value);
  }
}
