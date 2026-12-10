import { Component, computed, input } from '@angular/core';

type StepState = 'done' | 'current' | 'todo';

const ITEM: Record<StepState, string> = {
  done: 'text-ink-muted',
  current: 'text-primary-dark font-bold',
  todo: 'text-ink-muted',
};
const DOT_BASE = 'absolute top-1 left-1/2 -ml-1.25 size-2.5 rounded-full';
const DOT: Record<StepState, string> = {
  done: 'bg-brand-cyan',
  current: 'bg-primary-dark ring-4 ring-primary-100',
  todo: 'bg-gray-300',
};
const LINE_BASE =
  'absolute top-2 left-[calc(50%+8px)] h-0.5 w-[calc(100%-16px)]';

/**
 * A horizontal progress tracker: an `<ol>` with done and current steps.
 * See docs/COMPONENTS.md → ProgressSteps.
 */
@Component({
  selector: 'ras-progress-steps',
  template: `
    <ol [attr.aria-label]="label()" class="m-0 flex p-0">
      @for (step of items(); track step.name; let last = $last) {
        <li
          class="relative flex-1 list-none pt-4.5 text-center text-xs {{
            itemClass[step.state]
          }}"
          [attr.aria-current]="step.state === 'current' ? 'step' : null"
        >
          <span
            data-part="dot"
            aria-hidden="true"
            class="{{ dotBase }} {{ dotClass[step.state] }}"
          ></span>
          @if (!last) {
            <span
              data-part="line"
              aria-hidden="true"
              class="{{ lineBase }} {{
                step.state === 'done' ? 'bg-brand-cyan' : 'bg-gray-300'
              }}"
            ></span>
          }
          {{ step.name }}
        </li>
      }
    </ol>
  `,
})
export class ProgressSteps {
  readonly steps = input.required<readonly string[]>();
  readonly current = input.required<string>();
  readonly label = input.required<string>();

  protected readonly itemClass = ITEM;
  protected readonly dotClass = DOT;
  protected readonly dotBase = DOT_BASE;
  protected readonly lineBase = LINE_BASE;

  protected readonly items = computed(() => {
    const at = this.steps().indexOf(this.current());
    return this.steps().map((name, i) => ({
      name,
      state: (i < at ? 'done' : i === at ? 'current' : 'todo') as StepState,
    }));
  });
}
