import { Component, computed, input } from '@angular/core';

/**
 * Static label, projected control, hint and error. It does not touch the
 * control: bind `aria-invalid` and `[attr.aria-describedby]="field.describedBy()"`
 * on it through a `#field="rasField"` reference. See docs/COMPONENTS.md → Text input.
 */
@Component({
  selector: 'ras-field',
  exportAs: 'rasField',
  host: { class: 'block' },
  template: `
    <label
      [attr.for]="for()"
      class="mb-1.5 block text-sm font-semibold text-ink"
      >{{ label() }}</label
    >
    <ng-content />
    @if (hint()) {
      <p [id]="hintId()" class="mt-1 text-xs text-ink-muted">{{ hint() }}</p>
    }
    @if (error()) {
      <p [id]="errorId()" class="mt-1 text-sm font-semibold text-error">
        {{ error() }}
      </p>
    }
  `,
})
export class FormField {
  readonly label = input.required<string>();
  readonly for = input.required<string>();
  readonly hint = input<string | undefined>(undefined);
  readonly error = input<string | null | undefined>(null);

  readonly hintId = computed(() => `${this.for()}-hint`);
  readonly errorId = computed(() => `${this.for()}-error`);

  /** The ids that exist right now, error first, for `aria-describedby`. */
  readonly describedBy = computed(
    () =>
      [this.error() ? this.errorId() : '', this.hint() ? this.hintId() : '']
        .filter(Boolean)
        .join(' ') || null,
  );
}
