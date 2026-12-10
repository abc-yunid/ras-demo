import { booleanAttribute, Component, input } from '@angular/core';

/** A bold age label, coloured past or near its target, with an optional sub-line. */
@Component({
  selector: 'ras-age-indicator',
  template: `
    <span
      data-part="label"
      class="font-bold {{
        overdue() ? 'text-error' : near() ? 'text-attention-ink' : 'text-ink'
      }}"
      >{{ label() }}</span
    >
    @if (sub()) {
      <div data-part="sub" class="text-xs text-ink-muted">{{ sub() }}</div>
    }
  `,
})
export class AgeIndicator {
  readonly label = input.required<string>();
  readonly overdue = input(false, { transform: booleanAttribute });
  readonly near = input(false, { transform: booleanAttribute });
  readonly sub = input<string | undefined>(undefined);
}
