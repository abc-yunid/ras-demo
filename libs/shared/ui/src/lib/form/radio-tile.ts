import { Directive } from '@angular/core';

/**
 * A bordered tile on a `<label>` wrapping a native radio; the checked tile
 * is tinted through `:has(:checked)`. See docs/COMPONENTS.md → Checkbox and radio.
 */
@Directive({
  selector: 'label[rasRadioTile]',
  host: {
    class:
      'inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-gray-600 bg-white px-3 py-2 text-sm ' +
      'has-[:checked]:border-primary has-[:checked]:bg-primary-50 has-[:checked]:text-primary-dark',
  },
})
export class RadioTile {}
