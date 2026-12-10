import { booleanAttribute, computed, Directive, input } from '@angular/core';

export type BadgeTone =
  | 'primary'
  | 'primary-solid'
  | 'attention'
  | 'success'
  | 'error'
  | 'flag'
  | 'neutral';
export type BadgeShape = 'pill' | 'square';

const BASE =
  'inline-flex items-center gap-1.5 whitespace-nowrap border text-xs font-bold';

/** Each tone keeps its text at AA on its own fill. See docs/DESIGN_SYSTEM.md → contrast. */
const TONES: Record<BadgeTone, string> = {
  primary: 'bg-primary-50 text-primary-dark border-transparent',
  'primary-solid': 'bg-primary-100 text-primary-dark border-transparent',
  attention: 'bg-attention-50 text-attention-ink border-transparent',
  success: 'bg-white text-success border-success',
  error: 'bg-white text-error border-error',
  flag: 'bg-flag-50 text-flag border-flag-border',
  neutral: 'bg-gray-100 text-ink-muted border-transparent',
};

const SHAPES: Record<BadgeShape, string> = {
  pill: 'rounded-pill px-2.5',
  square: 'rounded-sm px-2',
};

const DOT =
  "before:size-[7px] before:rounded-full before:bg-current before:content-['']";

/**
 * Status or label badge on a native `<span>`. See docs/COMPONENTS.md → Badge.
 * A bare `rasBadge` attribute is neutral.
 */
@Directive({
  selector: 'span[rasBadge]',
  host: { '[class]': 'classes()' },
})
export class Badge {
  readonly tone = input<BadgeTone | ''>('neutral', { alias: 'rasBadge' });
  readonly shape = input<BadgeShape>('pill');
  readonly dot = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() =>
    [
      BASE,
      TONES[this.tone() || 'neutral'],
      SHAPES[this.shape()],
      this.dot() ? DOT : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
