import { Component, input, output } from '@angular/core';
import { Bucket, BucketStat } from '@ras/ticketing/domain';

const FILLS: Record<Bucket, string> = {
  1: 'bg-brand-cyan',
  2: 'bg-brand-cyan',
  3: 'bg-attention',
  4: 'bg-error',
};

/** Open tickets by age: four toggle buttons with proportional bars. */
@Component({
  selector: 'ras-aging-buckets',
  template: `
    <section
      aria-labelledby="aging-heading"
      class="rounded-sm border border-gray-300 bg-white px-4 py-3.5"
    >
      <h2
        id="aging-heading"
        class="mb-3 font-display text-base font-extrabold text-ink"
      >
        Open tickets by age · select a bar to filter
      </h2>
      <div class="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        @for (s of stats(); track s.bucket) {
          <button
            type="button"
            [attr.aria-pressed]="selected() === s.bucket ? 'true' : 'false'"
            class="rounded-sm border border-gray-300 bg-white px-3 py-2.5 text-left transition-shadow duration-150 hover:shadow-raised {{
              selected() === s.bucket ? pressed : ''
            }}"
            (click)="bucketSelect.emit(s.bucket)"
          >
            <span class="font-display text-h3 font-extrabold text-ink">{{
              s.count
            }}</span>
            <span class="text-sm text-ink-muted"> {{ s.label }}</span>
            <span
              class="mt-1.5 mb-1 block h-2 overflow-hidden rounded-full bg-gray-100"
              aria-hidden="true"
            >
              <span
                data-part="fill"
                class="block h-full rounded-full {{ fills[s.bucket] }}"
                [style.width.%]="s.pct"
              ></span>
            </span>
            <span class="block text-xs text-ink-muted">{{
              s.overdue ? s.overdue + ' past target' : 'All within target'
            }}</span>
          </button>
        }
      </div>
    </section>
  `,
})
export class AgingBuckets {
  readonly stats = input.required<readonly BucketStat[]>();
  readonly selected = input<Bucket | null>(null);
  readonly bucketSelect = output<Bucket>();

  protected readonly fills = FILLS;
  protected readonly pressed = 'shadow-[inset_0_0_0_2px_var(--color-primary)]';
}
