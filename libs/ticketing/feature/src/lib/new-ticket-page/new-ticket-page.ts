import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  Button,
  FormField,
  Input,
  RadioTile,
  Select,
  ToastService,
} from '@ras/shared/ui';
import { TicketStore } from '@ras/ticketing/data-access';
import {
  CATEGORIES,
  NewTicketErrors,
  NewTicketField,
  NewTicketInput,
  OpCo,
  Priority,
  TicketType,
  validateNewTicket,
} from '@ras/ticketing/domain';
import { TicketDrawerOpener } from '../open-ticket';

const IDS: Record<NewTicketField, string> = {
  cat: 'nt-cat',
  acct: 'nt-acct',
  subject: 'nt-subject',
  desc: 'nt-desc',
};

/** The ESCO New ticket form. Validation runs on submit, as in the prototype. */
@Component({
  selector: 'ras-new-ticket-page',
  imports: [Button, FormField, Input, RadioTile, ReactiveFormsModule, Select],
  template: `
    <div class="mb-4.5">
      <h1 class="font-display text-h1 font-extrabold">New ticket</h1>
      <p class="mt-1 text-ink-muted">
        Raise a dispute or inquiry. You’ll get updates here and by email.
      </p>
    </div>
    <form
      [formGroup]="form"
      (ngSubmit)="submit()"
      class="grid max-w-225 gap-4.5 rounded-sm border border-gray-300 bg-white px-5.5 py-5 lg:grid-cols-2"
    >
      <fieldset class="lg:col-span-2">
        <legend class="mb-1.5 text-sm font-semibold text-ink">Type</legend>
        <div class="flex flex-wrap gap-2">
          @for (t of types; track t) {
            <label rasRadioTile
              ><input
                type="radio"
                formControlName="type"
                name="type"
                [value]="t"
                [attr.value]="t"
              />
              {{ t }}</label
            >
          }
        </div>
      </fieldset>

      <ras-field
        #cat="rasField"
        label="Category"
        for="nt-cat"
        [error]="errors().cat"
      >
        <select
          rasSelect
          id="nt-cat"
          formControlName="cat"
          [attr.aria-invalid]="errors().cat ? 'true' : null"
          [attr.aria-describedby]="cat.describedBy()"
        >
          <option value="">Choose a category</option>
          @for (c of categories; track c) {
            <option [value]="c">{{ c }}</option>
          }
        </select>
      </ras-field>

      <ras-field label="Operating company" for="nt-opco">
        <select rasSelect id="nt-opco" formControlName="opco">
          <option value="CECONY">CECONY</option>
          <option value="O&R">O&amp;R</option>
        </select>
      </ras-field>

      <ras-field
        #acct="rasField"
        label="Account number (optional)"
        for="nt-acct"
        hint="Accepted in both 11-digit and 15-digit formats. Shown masked after submit."
        [error]="errors().acct"
      >
        <input
          rasInput
          id="nt-acct"
          formControlName="acct"
          inputmode="numeric"
          autocomplete="off"
          placeholder="11 or 15 digits"
          [attr.aria-invalid]="errors().acct ? 'true' : null"
          [attr.aria-describedby]="acct.describedBy()"
        />
      </ras-field>

      <fieldset aria-describedby="nt-prio-hint">
        <legend class="mb-1.5 text-sm font-semibold text-ink">
          Your priority
        </legend>
        <div class="flex flex-wrap gap-2">
          @for (p of priorities; track p) {
            <label rasRadioTile
              ><input
                type="radio"
                formControlName="prio"
                name="prio"
                [value]="p"
                [attr.value]="p"
              />
              {{ p }}</label
            >
          }
        </div>
        <p id="nt-prio-hint" class="mt-1 text-xs text-ink-muted">
          Tells the Company how urgent this is for you. The Company may adjust
          it based on business impact.
        </p>
      </fieldset>

      <ras-field
        #subject="rasField"
        class="lg:col-span-2"
        label="Subject"
        for="nt-subject"
        [error]="errors().subject"
      >
        <input
          rasInput
          id="nt-subject"
          formControlName="subject"
          maxlength="120"
          placeholder="Short summary"
          [attr.aria-invalid]="errors().subject ? 'true' : null"
          [attr.aria-describedby]="subject.describedBy()"
        />
      </ras-field>

      <ras-field
        #desc="rasField"
        class="lg:col-span-2"
        label="Description"
        for="nt-desc"
        [error]="errors().desc"
      >
        <textarea
          rasInput
          id="nt-desc"
          formControlName="desc"
          placeholder="What happened, which accounts or dates are affected, and what you expected"
          [attr.aria-invalid]="errors().desc ? 'true' : null"
          [attr.aria-describedby]="desc.describedBy()"
        ></textarea>
      </ras-field>

      <div class="lg:col-span-2">
        <p class="mb-1.5 text-sm font-semibold text-ink">Attachments</p>
        <div
          class="rounded-sm border-2 border-dashed border-gray-300 px-4 py-5 text-center text-sm text-ink-muted"
        >
          Drag files here or browse · PDF, XLSX, CSV, PNG up to 10 MB (not
          stored in this prototype)
        </div>
      </div>

      <label class="flex items-center gap-2 text-sm lg:col-span-2">
        <input type="checkbox" formControlName="email" />
        Also send me replies and status changes by email
        (dana.reyes&#64;harborlight.example)
      </label>

      <div class="flex flex-wrap gap-2.5 lg:col-span-2">
        <button rasButton type="submit">Submit ticket</button>
        <button rasButton="secondary" type="button" (click)="cancel()">
          Cancel
        </button>
      </div>
    </form>
  `,
})
export class NewTicketPage {
  private readonly store = inject(TicketStore);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly opener = inject(TicketDrawerOpener);

  protected readonly types: readonly TicketType[] = ['Dispute', 'Inquiry'];
  protected readonly priorities: readonly Priority[] = [
    'Low',
    'Medium',
    'High',
    'Urgent',
  ];
  protected readonly categories = CATEGORIES;
  protected readonly errors = signal<NewTicketErrors>({});

  private readonly headerOpco = this.store.opco();
  protected readonly form = inject(NonNullableFormBuilder).group({
    type: 'Dispute' as TicketType,
    cat: '',
    opco: (this.headerOpco === 'ALL' ? 'CECONY' : this.headerOpco) as OpCo,
    acct: '',
    prio: 'Medium' as Priority,
    subject: '',
    desc: '',
    email: true,
  });

  protected submit(): void {
    const input: NewTicketInput = this.form.getRawValue();
    const errors = validateNewTicket(input);
    this.errors.set(errors);
    const first = Object.keys(errors)[0] as NewTicketField | undefined;
    if (first) {
      document.getElementById(IDS[first])?.focus();
      return;
    }
    const { id, notice } = this.store.submitNew(input);
    this.toasts.show(notice.text, notice.tone ?? 'default');
    void this.router
      .navigate(['/esco/tickets'])
      .then(() => this.opener.open(id));
  }

  protected cancel(): void {
    void this.router.navigate(['/esco/tickets']);
  }
}
