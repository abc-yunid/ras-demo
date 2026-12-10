export type ControlSize = 'md' | 'sm';

/** md: the COMPONENTS.md underline field. sm: the compact boxed control for dense UI. */
export const CONTROL_SIZES: Record<ControlSize, string> = {
  md:
    'w-full border-0 border-b-2 border-gray-600 bg-white px-3 py-2.5 text-base text-ink ' +
    'aria-invalid:border-error aria-invalid:bg-error-bg',
  sm:
    'h-9 rounded-sm border border-gray-600 bg-white px-2 text-sm text-ink ' +
    'aria-invalid:border-error',
};

export const TEXTAREA_SIZES: Record<ControlSize, string> = {
  md: CONTROL_SIZES.md + ' min-h-28',
  sm:
    'min-h-17.5 rounded-sm border border-gray-600 bg-white px-2 py-2 text-sm text-ink ' +
    'aria-invalid:border-error',
};
