import { computed, Directive, input } from '@angular/core';
import { CONTROL_SIZES, ControlSize } from './control-classes';

/** Native select in the `md` or `sm` size. See docs/COMPONENTS.md → Select. */
@Directive({
  selector: 'select[rasSelect]',
  host: { '[class]': 'classes()' },
})
export class Select {
  readonly size = input<ControlSize>('md');

  protected readonly classes = computed(() => CONTROL_SIZES[this.size()]);
}
