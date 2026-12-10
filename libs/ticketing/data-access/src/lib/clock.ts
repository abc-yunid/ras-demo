import { InjectionToken } from '@angular/core';

/** The ticketing clock. Override with a fixed function in specs. */
export const TICKETING_CLOCK = new InjectionToken<() => number>(
  'TICKETING_CLOCK',
  { providedIn: 'root', factory: () => Date.now },
);
