import { Component, computed, input, model } from '@angular/core';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}
export type SegmentedTone = 'primary' | 'neutral';

const GROUP: Record<SegmentedTone, string> = {
  primary: 'inline-flex rounded-pill border-2 border-primary',
  neutral: 'inline-flex rounded-pill border border-gray-600',
};
// No overflow clipping on the group: it would cut off the focus ring. The end
// buttons carry the pill corners instead.
const BUTTON =
  'px-4 py-1.5 text-sm transition-colors duration-150 first:rounded-l-pill last:rounded-r-pill';
const ON = 'bg-primary text-white font-bold';
const OFF: Record<SegmentedTone, string> = {
  primary: 'bg-white text-primary font-bold hover:bg-gray-50',
  neutral: 'bg-white text-ink font-semibold hover:bg-gray-50',
};

/**
 * A pill group of toggle buttons, one pressed at a time.
 * See docs/COMPONENTS.md → SegmentedControl.
 */
@Component({
  selector: 'ras-segmented',
  template: `
    <div role="group" [attr.aria-label]="label()" [class]="groupClass()">
      @for (option of options(); track option.value) {
        <button
          type="button"
          [attr.aria-pressed]="option.value === value() ? 'true' : 'false'"
          [class]="buttonClass(option.value === value())"
          (click)="value.set(option.value)"
        >
          {{ option.label }}
        </button>
      }
    </div>
  `,
})
export class SegmentedControl<T extends string> {
  readonly options = input.required<readonly SegmentOption<T>[]>();
  readonly value = model.required<T>();
  readonly label = input.required<string>();
  readonly tone = input<SegmentedTone>('primary');

  protected readonly groupClass = computed(() => GROUP[this.tone()]);

  protected buttonClass(pressed: boolean): string {
    return `${BUTTON} ${pressed ? ON : OFF[this.tone()]}`;
  }
}
