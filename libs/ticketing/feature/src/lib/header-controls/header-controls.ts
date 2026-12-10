import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SegmentedControl, SegmentOption, Select } from '@ras/shared/ui';
import { TicketStore } from '@ras/ticketing/data-access';
import { OpcoFilter, Role } from '@ras/ticketing/domain';

const ROLES: readonly SegmentOption<Role>[] = [
  { value: 'esco', label: 'ESCO view' },
  { value: 'company', label: 'Company view' },
];

const PERSONAS: Record<Role, { initials: string; name: string; org: string }> =
  {
    esco: { initials: 'HL', name: 'Dana Reyes', org: 'Harbor Light Energy' },
    company: {
      initials: 'PN',
      name: 'Priya Natarajan',
      org: 'Retail Choice, Con Edison',
    },
  };

/** Operating company filter, the View as role toggle and the persona block. */
@Component({
  selector: 'ras-ticketing-header-controls',
  imports: [SegmentedControl, Select],
  host: { class: 'flex flex-wrap items-center gap-6' },
  template: `
    <label class="flex items-center gap-2 text-sm text-ink-muted">
      Operating company
      <select
        rasSelect
        size="sm"
        aria-label="Operating company"
        (change)="setOpco($event)"
      >
        @for (o of opcos; track o.value) {
          <option [value]="o.value" [selected]="store.opco() === o.value">
            {{ o.label }}
          </option>
        }
      </select>
    </label>
    <ras-segmented
      label="View as"
      [options]="roles"
      [value]="store.role()"
      (valueChange)="switchRole($event)"
    />
    <div class="flex items-center gap-2 text-sm leading-4.5">
      <span
        data-part="avatar"
        aria-hidden="true"
        class="grid size-8 place-items-center rounded-full bg-primary-50 font-bold text-primary-dark"
        >{{ persona().initials }}</span
      >
      <span
        >{{ persona().name }}<br /><small class="text-xs text-ink-muted">{{
          persona().org
        }}</small></span
      >
    </div>
  `,
})
export class HeaderControls {
  protected readonly store = inject(TicketStore);
  private readonly router = inject(Router);

  protected readonly roles = ROLES;
  protected readonly opcos: readonly { value: OpcoFilter; label: string }[] = [
    { value: 'ALL', label: 'All' },
    { value: 'CECONY', label: 'CECONY' },
    { value: 'O&R', label: 'O&R' },
  ];
  protected readonly persona = computed(() => PERSONAS[this.store.role()]);

  protected setOpco(event: Event): void {
    this.store.setOpco((event.target as HTMLSelectElement).value as OpcoFilter);
  }

  /** The route's entry applies the prototype's setRole() resets. */
  protected switchRole(role: Role): void {
    void this.router.navigateByUrl(
      role === 'esco' ? '/esco/tickets' : '/company/queue',
    );
  }
}
