import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ToastService } from '@ras/shared/ui';
import { TICKETING_CLOCK, TicketStore } from '@ras/ticketing/data-access';
import { TicketDrawerOpener } from '../open-ticket';
import { ticketingRoutes } from '../ticketing.routes';

const NOW = Date.UTC(2026, 11, 10, 12);

async function setup(opco?: 'O&R') {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(ticketingRoutes),
      { provide: TICKETING_CLOCK, useValue: () => NOW },
    ],
  });
  const store = TestBed.inject(TicketStore);
  if (opco) store.setOpco(opco);
  const openDrawer = vi
    .spyOn(TestBed.inject(TicketDrawerOpener), 'open')
    .mockImplementation(() => undefined);
  const show = vi.spyOn(TestBed.inject(ToastService), 'show');
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl('/esco/new');
  harness.fixture.detectChanges();
  const el = harness.fixture.nativeElement as HTMLElement;
  const q = <T extends HTMLElement>(sel: string) => el.querySelector(sel) as T;
  const render = () => harness.fixture.detectChanges();
  const set = (sel: string, value: string) => {
    const c = q<HTMLInputElement>(sel);
    c.value = value;
    c.dispatchEvent(new Event(c.tagName === 'SELECT' ? 'change' : 'input'));
  };
  const submit = async () => {
    q<HTMLButtonElement>('button[type="submit"]').click();
    await harness.fixture.whenStable();
    render();
  };
  const errorText = () =>
    Array.from(el.querySelectorAll('[id$="-error"]')).map((e) =>
      e.textContent?.trim(),
    );
  return {
    harness,
    el,
    q,
    set,
    submit,
    render,
    errorText,
    store,
    openDrawer,
    show,
    router: TestBed.inject(Router),
  };
}

describe('NewTicketPage', () => {
  it('shows the heading, fields, defaults, hints and placeholders', async () => {
    const { el, q } = await setup();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('New ticket');
    expect(el.textContent).toContain(
      'Raise a dispute or inquiry. You’ll get updates here and by email.',
    );
    expect(
      q<HTMLInputElement>('input[name="type"][value="Dispute"]').checked,
    ).toBe(true);
    expect(
      q<HTMLInputElement>('input[name="prio"][value="Medium"]').checked,
    ).toBe(true);
    expect(
      Array.from(el.querySelectorAll('input[name="prio"]')).map(
        (i) => (i as HTMLInputElement).value,
      ),
    ).toEqual(['Low', 'Medium', 'High', 'Urgent']);
    const cat = q<HTMLSelectElement>('#nt-cat');
    expect(cat.options[0].textContent?.trim()).toBe('Choose a category');
    expect(cat.options.length).toBe(8);
    expect(q<HTMLSelectElement>('#nt-opco').value).toBe('CECONY');
    const acct = q<HTMLInputElement>('#nt-acct');
    expect(acct.getAttribute('inputmode')).toBe('numeric');
    expect(acct.getAttribute('autocomplete')).toBe('off');
    expect(acct.placeholder).toBe('11 or 15 digits');
    expect(el.textContent).toContain(
      'Accepted in both 11-digit and 15-digit formats. Shown masked after submit.',
    );
    expect(el.textContent).toContain(
      'Tells the Company how urgent this is for you. The Company may adjust it based on business impact.',
    );
    expect(q<HTMLInputElement>('#nt-subject').getAttribute('maxlength')).toBe(
      '120',
    );
    expect(q<HTMLInputElement>('#nt-subject').placeholder).toBe(
      'Short summary',
    );
    expect(q<HTMLTextAreaElement>('#nt-desc').placeholder).toBe(
      'What happened, which accounts or dates are affected, and what you expected',
    );
    expect(el.textContent).toContain(
      'Drag files here or browse · PDF, XLSX, CSV, PNG up to 10 MB (not stored in this prototype)',
    );
    const email = q<HTMLInputElement>('input[type="checkbox"]');
    expect(email.checked).toBe(true);
    expect(email.closest('label')?.textContent).toContain(
      'Also send me replies and status changes by email (dana.reyes@harborlight.example)',
    );
    expect(el.querySelectorAll('fieldset legend').length).toBe(2);
  });

  it('preselects the header operating company', async () => {
    const { q } = await setup('O&R');
    expect(q<HTMLSelectElement>('#nt-opco').value).toBe('O&R');
  });

  it('an empty submit shows three errors, marks them invalid and focuses Category', async () => {
    const { q, submit, errorText, store } = await setup();
    await submit();
    expect(errorText()).toEqual([
      'Choose a category.',
      'Add a subject of at least 5 characters.',
      'Describe the issue in a sentence or two.',
    ]);
    for (const id of ['nt-cat', 'nt-subject', 'nt-desc']) {
      expect(q(`#${id}`).getAttribute('aria-invalid')).toBe('true');
      expect(q(`#${id}`).getAttribute('aria-describedby')).toContain(
        `${id}-error`,
      );
    }
    expect(q('#nt-acct').hasAttribute('aria-invalid')).toBe(false);
    expect(document.activeElement).toBe(q('#nt-cat'));
    expect(store.tickets().length).toBe(12);
  });

  it('a bad account adds the account error and focuses it when first', async () => {
    const { q, set, submit, errorText } = await setup();
    set('#nt-cat', 'Portal access');
    set('#nt-acct', '123');
    await submit();
    expect(errorText()).toContain(
      'Enter an 11-digit or 15-digit account number.',
    );
    expect(q('#nt-acct').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(q('#nt-acct'));
  });

  it('a valid submit creates RA-10489, toasts, returns to My tickets and opens it', async () => {
    const { set, submit, store, show, router, openDrawer, el } = await setup();
    (
      el.querySelector(
        'input[name="type"][value="Inquiry"]',
      ) as HTMLInputElement
    ).click();
    set('#nt-cat', 'Portal access');
    set('#nt-acct', '715-400-22891');
    set('#nt-subject', 'Analyst needs access');
    set('#nt-desc', 'Please add our new billing analyst.');
    await submit();
    const t = store.tickets()[0];
    expect(t.id).toBe('RA-10489');
    expect(t.type).toBe('Inquiry');
    expect(t.acct).toBe('71540022891');
    expect(show).toHaveBeenCalledWith(
      'RA-10489 submitted. Confirmation sent in the portal and by email.',
      'default',
    );
    expect(router.url).toBe('/esco/tickets');
    expect(openDrawer).toHaveBeenCalledWith('RA-10489');
  });

  it('Cancel returns to My tickets without creating anything', async () => {
    const { el, harness, router, store } = await setup();
    const cancel = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Cancel',
    ) as HTMLButtonElement;
    cancel.click();
    await harness.fixture.whenStable();
    expect(router.url).toBe('/esco/tickets');
    expect(store.tickets().length).toBe(12);
  });
});
