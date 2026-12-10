import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Application header: logo, wordmark and product name in a labelled home
 * link, and a projected right-hand slot. See docs/COMPONENTS.md → AppHeader.
 */
@Component({
  selector: 'ras-app-header',
  imports: [RouterLink],
  template: `
    <header
      class="flex min-h-15 flex-wrap items-center gap-6 border-b-3 border-brand-cyan bg-white px-6 py-2"
    >
      <a
        [routerLink]="homeLink()"
        [attr.aria-label]="wordmark() + ' ' + product() + ' home'"
        class="flex items-center gap-4.5 no-underline hover:no-underline"
      >
        <span class="flex items-center gap-2.5">
          <img [src]="logoSrc()" alt="" class="h-8.5 w-auto" />
          <span
            class="font-display text-2xl font-extrabold text-primary-dark"
            >{{ wordmark() }}</span
          >
        </span>
        <span
          class="border-l border-gray-300 pl-4.5 font-display text-base font-semibold text-ink"
          >{{ product() }}</span
        >
      </a>
      <span class="flex-1" aria-hidden="true"></span>
      <ng-content />
    </header>
  `,
})
export class AppHeader {
  readonly logoSrc = input.required<string>();
  readonly wordmark = input.required<string>();
  readonly product = input.required<string>();
  readonly homeLink = input<string>('/');
}
