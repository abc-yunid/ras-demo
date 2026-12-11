import { InteractivityChecker } from '@angular/cdk/a11y';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DrawerService, ToastService } from '@ras/shared/ui';
import { TICKETING_CLOCK, TicketStore } from '@ras/ticketing/data-access';
import { TicketDrawerOpener } from '../open-ticket';

const NOW = Date.UTC(2026, 11, 10, 12);

/** jsdom has no layout, so CDK sees every element as invisible. */
@Injectable()
class LayoutlessChecker extends InteractivityChecker {
  override isVisible(): boolean {
    return true;
  }
}

async function setup(role: 'esco' | 'company', id: string) {
  TestBed.configureTestingModule({
    providers: [
      { provide: TICKETING_CLOCK, useValue: () => NOW },
      { provide: InteractivityChecker, useClass: LayoutlessChecker },
    ],
  });
  const store = TestBed.inject(TicketStore);
  store.enter(role, role === 'esco' ? 'mine' : 'queue');
  const show = vi.spyOn(TestBed.inject(ToastService), 'show');
  const flush = async () => {
    TestBed.tick();
    await new Promise((r) => setTimeout(r, 0));
    TestBed.tick();
  };
  TestBed.inject(TicketDrawerOpener).open(id);
  await flush();
  const panel = () => document.querySelector('[role="dialog"]') as HTMLElement;
  const text = () => panel().textContent ?? '';
  const button = (label: string) =>
    Array.from(panel().querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === label,
    ) as HTMLButtonElement | undefined;
  const ticket = () => store.tickets().find((t) => t.id === id);
  return { store, show, flush, panel, text, button, ticket };
}

describe('TicketDrawer', () => {
  afterEach(() => {
    TestBed.inject(DrawerService).close();
    document.body.innerHTML = '';
  });

  describe('Company', () => {
    it('labels the dialog with the subject and focuses ×', async () => {
      const { panel } = await setup('company', 'RA-10482');
      const title = panel().querySelector('#drawer-title') as HTMLElement;
      expect(title.tagName).toBe('H2');
      expect(title.textContent?.trim()).toBe(
        'Supply charge billed at utility rate for March cycle',
      );
      expect(panel().getAttribute('aria-labelledby')).toBe('drawer-title');
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
    });

    it('shows the eyebrow and header badges', async () => {
      const { panel, text } = await setup('company', 'RA-10482');
      expect(text()).toContain('RA-10482 · DISPUTE');
      expect(text()).toContain('Priority: High');
      expect(text()).not.toContain('ESCO requested');
      expect(text()).toContain('⚑ Flagged');
      const age = panel().querySelector('[data-part="age"]') as HTMLElement;
      expect(age.textContent?.trim()).toBe('Age 4d · past target');
      expect(age.classList).toContain('text-error');
    });

    it('shows "ESCO requested" when the priorities differ', async () => {
      const { text } = await setup('company', 'RA-10474');
      expect(text()).toContain('Priority: Medium');
      expect(text()).toContain('ESCO requested: High');
    });

    it('marks the progress steps', async () => {
      const { panel } = await setup('company', 'RA-10482');
      const current = panel().querySelector('li[aria-current="step"]');
      expect(current?.textContent?.trim()).toBe('Awaiting ESCO');
      expect(panel().querySelector('ol')?.getAttribute('aria-label')).toBe(
        'Progress',
      );
    });

    it('the Status select updates the store and appends the message', async () => {
      const { panel, flush, ticket, show, text } = await setup(
        'company',
        'RA-10482',
      );
      const select = panel().querySelector('#d-status') as HTMLSelectElement;
      expect(
        panel().querySelector('label[for="d-status"]')?.textContent?.trim(),
      ).toBe('Status');
      select.value = 'Resolved';
      select.dispatchEvent(new Event('change'));
      await flush();
      expect(ticket()?.status).toBe('Resolved');
      expect(text()).toContain(
        'Status changed from Awaiting ESCO to Resolved. ESCO notified in the portal and by email.',
      );
      expect(show).toHaveBeenCalledWith('RA-10482 is now Resolved', 'default');
    });

    it('the priority select applies the reason', async () => {
      const { panel, flush, ticket } = await setup('company', 'RA-10461');
      expect(
        panel().querySelector('label[for="d-prio"]')?.textContent?.trim(),
      ).toBe('Priority (ESCO asked Medium)');
      expect(
        panel().querySelector('label[for="d-reason"]')?.classList,
      ).toContain('sr-only');
      expect(panel().textContent).toContain('Target age for Medium: 7 days');
      const reason = panel().querySelector('#d-reason') as HTMLInputElement;
      expect(reason.placeholder).toBe('Reason, e.g. affects 40 accounts');
      reason.value = ' affects 40 accounts ';
      reason.dispatchEvent(new Event('input'));
      const select = panel().querySelector('#d-prio') as HTMLSelectElement;
      select.value = 'Urgent';
      select.dispatchEvent(new Event('change'));
      await flush();
      expect(ticket()?.coPrio).toBe('Urgent');
      expect(ticket()?.prioReason).toBe('affects 40 accounts');
      expect(panel().textContent).toContain('Target age for Urgent: 1 day');
    });

    it('Escape from the Priority or Assigned to select closes the drawer', async () => {
      for (const sel of ['#d-prio', '#d-assign']) {
        const { panel } = await setup('company', 'RA-10461');
        const drawer = TestBed.inject(DrawerService);
        const select = panel().querySelector(sel) as HTMLSelectElement;
        select.focus();
        select.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
        );
        expect(drawer.isOpen()).toBe(false);
        drawer.close();
        TestBed.resetTestingModule();
        document.body.innerHTML = '';
      }
    });

    it('clears the reason after a change, so the next change has none', async () => {
      const { panel, flush, ticket } = await setup('company', 'RA-10461');
      const reason = panel().querySelector('#d-reason') as HTMLInputElement;
      const select = panel().querySelector('#d-prio') as HTMLSelectElement;
      reason.value = 'affects 40 accounts';
      reason.dispatchEvent(new Event('input'));
      select.value = 'High';
      select.dispatchEvent(new Event('change'));
      await flush();
      expect(reason.value).toBe('');
      select.value = 'Medium';
      select.dispatchEvent(new Event('change'));
      await flush();
      const last = ticket()?.messages.at(-1)?.text ?? '';
      expect(last).toContain('Priority changed from High to Medium');
      expect(last).not.toContain('· Reason:');
    });

    it('the Assigned to select assigns', async () => {
      const { panel, flush, ticket } = await setup('company', 'RA-10485');
      const select = panel().querySelector('#d-assign') as HTMLSelectElement;
      select.value = 'group:EDI Support';
      select.dispatchEvent(new Event('change'));
      await flush();
      expect(ticket()?.assignee).toBe('group:EDI Support');
      expect(ticket()?.status).toBe('In progress');
    });

    it('the long flag toggle flips the flag without a toast', async () => {
      const { button, flush, ticket, show } = await setup(
        'company',
        'RA-10461',
      );
      button('⚐ Flag for prioritization')?.click();
      await flush();
      expect(ticket()?.flagged).toBe(true);
      expect(show).not.toHaveBeenCalled();
      expect(button('⚑ Flagged for prioritization')).toBeDefined();
    });

    it('re-renders when the store changes behind it', async () => {
      const { store, flush, text } = await setup('company', 'RA-10461');
      expect(text()).not.toContain('⚑ Flagged');
      store.toggleFlag('RA-10461');
      await flush();
      expect(text()).toContain('⚑ Flagged');
    });

    it('shows internal notes to the Company', async () => {
      const { store, flush, text } = await setup('company', 'RA-10461');
      store.send('RA-10461', {
        text: 'Check with billing',
        mode: 'note',
        alsoEmail: false,
        markAwaiting: false,
      });
      await flush();
      expect(text()).toContain('Check with billing');
      expect(text()).toContain('Internal note');
    });

    it('× closes the drawer and clears the open ticket', async () => {
      const { panel, store } = await setup('company', 'RA-10461');
      (
        panel().querySelector('button[aria-label="Close"]') as HTMLButtonElement
      ).click();
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(store.openId()).toBeNull();
    });
  });

  describe('ESCO', () => {
    it('shows the Company priority prefix, Handled by and Notifications', async () => {
      const { text } = await setup('esco', 'RA-10482');
      expect(text()).toContain('Company priority: High');
      expect(text()).toContain('Handled by');
      expect(text()).toContain('Retail Choice – Escalations');
      expect(text()).not.toContain('Retail Choice team');
      expect(text()).toContain('▲ Escalated');
      expect(text()).toContain('Portal and email');
      expect(text()).not.toContain('⚑ Flagged');
    });

    it('hides internal notes from the ESCO', async () => {
      TestBed.configureTestingModule({
        providers: [{ provide: TICKETING_CLOCK, useValue: () => NOW }],
      });
      const store = TestBed.inject(TicketStore);
      store.enter('company', 'queue');
      store.send('RA-10482', {
        text: 'Secret note',
        mode: 'note',
        alsoEmail: false,
        markAwaiting: false,
      });
      store.enter('esco', 'mine');
      TestBed.inject(TicketDrawerOpener).open('RA-10482');
      TestBed.tick();
      await new Promise((r) => setTimeout(r, 0));
      TestBed.tick();
      const panel = document.querySelector('[role="dialog"]') as HTMLElement;
      expect(panel.textContent).not.toContain('Secret note');
    });

    it('offers Reopen only on a Resolved ticket', async () => {
      const resolved = await setup('esco', 'RA-10471');
      expect(resolved.button('Reopen')).toBeDefined();
      resolved.button('Reopen')?.click();
      await resolved.flush();
      expect(resolved.ticket()?.status).toBe('In progress');
      expect(resolved.button('Reopen')).toBeUndefined();
    });

    it('has no Reopen on an open ticket', async () => {
      const { button } = await setup('esco', 'RA-10482');
      expect(button('Reopen')).toBeUndefined();
    });

    it('an ESCO reply on Awaiting ESCO moves it to In progress', async () => {
      const { panel, button, flush, ticket, show, text } = await setup(
        'esco',
        'RA-10482',
      );
      const box = panel().querySelector('textarea') as HTMLTextAreaElement;
      box.value = 'Rate code is RC-12.';
      box.dispatchEvent(new Event('input'));
      button('Send')?.click();
      await flush();
      expect(ticket()?.status).toBe('In progress');
      expect(text()).toContain('ESCO replied. Status back to In progress.');
      expect(show).toHaveBeenCalledWith(
        'Reply sent in the portal and by email.',
        'default',
      );
    });

    it('a blank send focuses the textarea', async () => {
      const { panel, button } = await setup('esco', 'RA-10482');
      button('Send')?.click();
      expect(document.activeElement).toBe(panel().querySelector('textarea'));
    });

    it('masks the account with Show/Hide', async () => {
      const { panel, button, flush } = await setup('esco', 'RA-10482');
      const acct = panel().querySelector(
        '[data-part="account"]',
      ) as HTMLElement;
      expect(acct.textContent?.trim()).toBe('•••• 0012');
      button('Show')?.click();
      await flush();
      expect(acct.textContent?.trim()).toBe('29018834500012');
    });
  });

  describe('Escalation', () => {
    const REASON = 'Customer rebill deadline is Friday';
    const escalateInput = () =>
      document.querySelector(
        '[role="dialog"] #d-escalate',
      ) as HTMLInputElement | null;
    const type = (el: HTMLInputElement, value: string) => {
      el.value = value;
      el.dispatchEvent(new Event('input'));
    };
    const section = () =>
      document.querySelector(
        '[role="dialog"] section[aria-labelledby="d-esc-h"]',
      ) as HTMLElement | null;

    it('ESCO: no Escalate block on a ticket within target', async () => {
      await setup('esco', 'RA-10479');
      expect(escalateInput()).toBeNull();
    });

    it('ESCO: the reason input is named "Reason for escalation", max 200', async () => {
      await setup('esco', 'RA-10482');
      const el = escalateInput();
      expect(el?.getAttribute('aria-label')).toBe('Reason for escalation');
      expect(el?.getAttribute('maxlength')).toBe('200');
      expect(
        document.querySelector('[role="dialog"] label[for="d-escalate"]')
          ?.textContent,
      ).toContain('Escalate');
    });

    it('ESCO: an empty Escalate focuses the reason and changes nothing', async () => {
      const { button, ticket, show, flush } = await setup('esco', 'RA-10482');
      const before = ticket()?.messages.length;
      button('Escalate')?.click();
      await flush();
      expect(document.activeElement).toBe(escalateInput());
      expect(ticket()?.messages.length).toBe(before);
      expect(show).not.toHaveBeenCalled();
    });

    it('ESCO: a reason requests escalation, shows the line and removes the block', async () => {
      const { button, text, show, flush } = await setup('esco', 'RA-10482');
      const el = escalateInput() as HTMLInputElement;
      type(el, REASON);
      button('Escalate')?.click();
      await flush();
      expect(show).toHaveBeenCalledWith(
        'RA-10482 escalation requested. Con Edison notified in the portal and by email.',
        'attention',
      );
      expect(text()).toContain('Escalation requested ·');
      expect(text()).toContain('Company notified in the portal and by email');
      expect(escalateInput()).toBeNull();
    });

    it('ESCO: after a de-escalation the request line goes and the block returns (D-A)', async () => {
      const { store, text, flush } = await setup('esco', 'RA-10482');
      store.requestEscalation('RA-10482', REASON);
      await flush();
      expect(text()).toContain('Escalation requested ·');
      store.deescalate('RA-10482', 'x');
      await flush();
      expect(text()).not.toContain('Escalation requested ·');
      expect(escalateInput()).not.toBeNull();
    });

    it('Company: the Escalation section shows the summary; Acknowledge acknowledges', async () => {
      const { button, show, flush, panel } = await setup('company', 'RA-10482');
      expect(section()?.textContent).toContain('· auto');
      button('Acknowledge')?.click();
      await flush();
      expect(show).toHaveBeenCalledWith(
        'RA-10482 escalation acknowledged',
        'default',
      );
      expect(panel().textContent).toContain('▲ Escalated · acknowledged');
      expect(button('Acknowledge')).toBeUndefined();
      expect(section()?.textContent).toContain(
        'Acknowledged by Priya Natarajan',
      );
    });

    it('Company: an ESCO request shows its reason in the summary', async () => {
      const { store, flush } = await setup('company', 'RA-10482');
      store.requestEscalation('RA-10482', REASON);
      await flush();
      expect(section()?.textContent).toContain(`ESCO reason: ${REASON}`);
    });

    it('Company: De-escalate needs a reason, then removes the section and badge', async () => {
      const { button, show, flush, ticket, panel } = await setup(
        'company',
        'RA-10482',
      );
      button('De-escalate')?.click();
      await flush();
      const el = document.querySelector(
        '[role="dialog"] #d-deesc',
      ) as HTMLInputElement;
      expect(
        document.querySelector('[role="dialog"] label[for="d-deesc"]')
          ?.textContent,
      ).toContain('Reason for de-escalation');
      expect(document.activeElement).toBe(el);
      expect(ticket()?.escalation?.state).toBe('escalated');
      type(el, 'fix scheduled for Friday');
      button('De-escalate')?.click();
      await flush();
      expect(show).toHaveBeenCalledWith('RA-10482 de-escalated', 'default');
      expect(section()).toBeNull();
      expect(panel().textContent).not.toContain('▲ Escalated');
      expect(ticket()?.assignee).toBe('group:Retail Choice – Escalations');
    });

    it('Company: no Escalation section on a ticket that is not escalated', async () => {
      await setup('company', 'RA-10479');
      expect(section()).toBeNull();
    });
  });
});
