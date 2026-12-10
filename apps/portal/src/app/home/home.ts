import { Component } from '@angular/core';
import { Button } from '@ras/shared/ui';

/** Placeholder landing page. Replace with the first domain feature library's route. */
@Component({
  selector: 'ras-home',
  imports: [Button],
  template: `
    <section class="border-t-3 border-brand-cyan bg-surface p-5 md:p-10">
      <p class="font-display text-xs uppercase text-ink-muted">
        Retail Access System
      </p>
      <h1 class="mt-2 text-h1 md:text-display">Portal</h1>
      <p class="mt-4 max-w-prose text-body-lg">
        Blank Nx + Angular workspace. Build features as libraries under
        <code>libs/</code>, following AGENTS.md and docs/DESIGN_SYSTEM.md.
      </p>
      <div class="mt-7.5 flex flex-col gap-2.5 md:flex-row">
        <button rasButton type="button">Primary action</button>
        <button rasButton="secondary" type="button">Secondary</button>
        <a rasButton="link" href="https://nx.dev/docs/technologies/angular"
          >Nx Angular docs</a
        >
      </div>
    </section>
  `,
})
export class Home {}
