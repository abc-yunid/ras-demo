import { booleanAttribute, Component, input, output } from '@angular/core';

/**
 * Flag for prioritization. Inside a clickable row it stops its own click and
 * Enter so the row does not open.
 */
@Component({
  selector: 'ras-flag-toggle',
  template: `
    <button
      type="button"
      [attr.aria-pressed]="flagged() ? 'true' : 'false'"
      [attr.aria-label]="
        (flagged() ? 'Remove flag from ' : 'Flag ') + ticketId()
      "
      class="whitespace-nowrap rounded-sm border px-2 py-0.5 text-xs transition-colors duration-150 {{
        flagged()
          ? 'border-flag-border bg-flag-50 font-semibold text-flag'
          : 'border-gray-600 bg-white text-ink-muted hover:bg-gray-50'
      }}"
      (click)="onClick($event)"
      (keydown.enter)="$event.stopPropagation()"
    >
      {{ flagged() ? '⚑ Flagged' : '⚐ Flag'
      }}{{ long() ? ' for prioritization' : '' }}
    </button>
  `,
})
export class FlagToggle {
  readonly ticketId = input.required<string>();
  readonly flagged = input(false, { transform: booleanAttribute });
  readonly long = input(false, { transform: booleanAttribute });
  readonly flagToggle = output<void>();

  protected onClick(event: Event): void {
    event.stopPropagation();
    this.flagToggle.emit();
  }
}
