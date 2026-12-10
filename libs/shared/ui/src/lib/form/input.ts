import { computed, Directive, ElementRef, inject, input } from '@angular/core';
import { CONTROL_SIZES, ControlSize, TEXTAREA_SIZES } from './control-classes';

/**
 * Text input or textarea in the `md` (form) or `sm` (dense UI) size.
 * The label, hint and error come from `<ras-field>`. See docs/COMPONENTS.md → Text input.
 */
@Directive({
  selector: 'input[rasInput], textarea[rasInput]',
  host: { '[class]': 'classes()' },
})
export class Input {
  private readonly textarea =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName ===
    'TEXTAREA';

  readonly size = input<ControlSize>('md');

  protected readonly classes = computed(() =>
    this.textarea ? TEXTAREA_SIZES[this.size()] : CONTROL_SIZES[this.size()],
  );
}
