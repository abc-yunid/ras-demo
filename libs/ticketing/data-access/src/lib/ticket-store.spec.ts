import { TestBed } from '@angular/core/testing';
import { DAY_MS, NewTicketInput, Ticket } from '@ras/ticketing/domain';
import { TICKETING_CLOCK } from './clock';
import { TicketStore } from './ticket-store';

const NOW = Date.UTC(2026, 11, 10, 12);
let clockNow = NOW;

function setup() {
  clockNow = NOW;
  TestBed.configureTestingModule({
    providers: [{ provide: TICKETING_CLOCK, useValue: () => clockNow }],
  });
  return TestBed.inject(TicketStore);
}

function get(store: TicketStore, id: string): Ticket {
  const t = store.tickets().find((x) => x.id === id);
  if (!t) throw new Error(`missing ${id}`);
  return t;
}
const last = (t: Ticket) => t.messages[t.messages.length - 1];
const ids = (rows: readonly Ticket[]) => rows.map((t) => t.id);

describe('TicketStore', () => {
  describe('state and navigation', () => {
    it('starts as the prototype: ESCO, My tickets, age descending, nothing open', () => {
      const store = setup();
      expect(store.now).toBe(NOW);
      expect(store.role()).toBe('esco');
      expect(store.view()).toBe('mine');
      expect(store.opco()).toBe('ALL');
      expect(store.filter()).toBe('all');
      expect(store.sort()).toEqual({ key: 'age', dir: -1 });
      expect(store.openTicket()).toBeNull();
      expect(store.tickets().length).toBe(12);
    });

    it('enter applies the view preset and clears the bucket', () => {
      const store = setup();
      store.enter('esco', 'action');
      expect(store.filter()).toBe('action');
      store.enter('company', 'flagged');
      expect(store.role()).toBe('company');
      expect(store.filter()).toBe('flagged');
      store.toggleBucket(4);
      store.enter('company', 'queue');
      expect(store.filter()).toBe('all');
      expect(store.bucket()).toBeNull();
    });

    it('a role change clears the search and the open ticket; a view change does not', () => {
      const store = setup();
      store.setQuery('metro');
      store.open('RA-10482');
      store.enter('esco', 'action');
      expect(store.q()).toBe('metro');
      expect(store.openId()).toBe('RA-10482');
      store.enter('company', 'queue');
      expect(store.q()).toBe('');
      expect(store.openId()).toBeNull();
    });

    it('toggleTile goes back to all from the active tile', () => {
      const store = setup();
      store.toggleTile('action');
      expect(store.filter()).toBe('action');
      store.toggleTile('action');
      expect(store.filter()).toBe('all');
      store.toggleTile('all');
      expect(store.filter()).toBe('all');
    });

    it('toggleBucket toggles', () => {
      const store = setup();
      store.toggleBucket(2);
      expect(store.bucket()).toBe(2);
      store.toggleBucket(2);
      expect(store.bucket()).toBeNull();
    });

    it('sortBy flips the same key and starts a new key descending', () => {
      const store = setup();
      store.sortBy('age');
      expect(store.sort()).toEqual({ key: 'age', dir: 1 });
      store.sortBy('id');
      expect(store.sort()).toEqual({ key: 'id', dir: -1 });
      expect(ids(store.rows())).toEqual([
        'RA-10488',
        'RA-10482',
        'RA-10479',
        'RA-10471',
      ]);
    });

    it('the Aging view always sorts by age descending', () => {
      const store = setup();
      store.sortBy('id');
      store.enter('company', 'aging');
      store.sortBy('id');
      expect(store.sort()).toEqual({ key: 'age', dir: -1 });
      const rows = store.rows();
      const ages = rows.map((t) => NOW - t.created);
      expect([...ages].sort((a, b) => b - a)).toEqual(ages);
      expect(rows[0].id).toBe('RA-10452');
    });

    it('visible rows follow role, opco and search', () => {
      const store = setup();
      expect(store.visible().length).toBe(4);
      store.setOpco('O&R');
      expect(ids(store.visible())).toEqual(['RA-10479']);
      store.setOpco('ALL');
      store.setQuery('RA-10479');
      expect(ids(store.rows())).toEqual(['RA-10479']);
    });

    it('counts and tiles', () => {
      const store = setup();
      expect(store.navCounts()).toEqual({
        open: 3,
        action: 1,
        flaggedOpen: 1,
        overdue: 1,
      });
      expect(store.escoTiles()).toEqual({
        open: 3,
        action: 1,
        resolved: 1,
        urgent: 1,
      });
      store.enter('company', 'queue');
      expect(store.navCounts().flaggedOpen).toBe(4);
      expect(store.navCounts().overdue).toBe(6);
      expect(store.companyTiles()).toEqual({
        open: 11,
        overdue: 6,
        flagged: 4,
        unassigned: 4,
      });
      expect(store.buckets().map((b) => b.count)).toEqual([3, 3, 2, 3]);
    });

    it('open, close, reveal and reply mode', () => {
      const store = setup();
      store.setReplyMode('note');
      store.open('RA-10482');
      expect(store.openTicket()?.id).toBe('RA-10482');
      expect(store.replyMode()).toBe('reply');
      store.toggleReveal('RA-10482');
      expect(store.revealed().has('RA-10482')).toBe(true);
      store.toggleReveal('RA-10482');
      expect(store.revealed().has('RA-10482')).toBe(false);
      store.close();
      expect(store.openTicket()).toBeNull();
    });

    it('ticket(id) is a live signal, memoised per id', () => {
      const store = setup();
      const t = store.ticket('RA-10461');
      expect(store.ticket('RA-10461')).toBe(t);
      expect(t()?.flagged).toBe(false);
      store.toggleFlag('RA-10461');
      expect(t()?.flagged).toBe(true);
      expect(store.ticket('RA-404')()).toBeUndefined();
    });
  });

  describe('actions', () => {
    it('toggleFlag logs and returns the table notice', () => {
      const store = setup();
      clockNow = NOW + 1000;
      expect(store.toggleFlag('RA-10461')).toEqual({
        text: 'RA-10461 flagged for prioritization',
      });
      expect(last(get(store, 'RA-10461'))).toEqual({
        role: 'system',
        who: 'System',
        channel: 'system',
        at: NOW + 1000,
        text: 'Flagged for prioritization.',
        internal: false,
      });
      expect(store.toggleFlag('RA-10461')).toEqual({
        text: 'RA-10461 flag removed',
      });
      expect(last(get(store, 'RA-10461')).text).toBe(
        'Unflagged for prioritization.',
      );
    });

    it('setPriority logs the change and reason; unchanged is a no-op', () => {
      const store = setup();
      const before = get(store, 'RA-10461').messages.length;
      expect(store.setPriority('RA-10461', 'Medium', '')).toBeNull();
      expect(get(store, 'RA-10461').messages.length).toBe(before);
      expect(
        store.setPriority('RA-10461', 'Urgent', 'affects 40 accounts'),
      ).toEqual({ text: 'RA-10461 priority set to Urgent' });
      const t = get(store, 'RA-10461');
      expect(t.coPrio).toBe('Urgent');
      expect(t.prioReason).toBe('affects 40 accounts');
      expect(last(t).text).toBe(
        'Priority changed from Medium to Urgent · Reason: affects 40 accounts by Priya Natarajan.',
      );
      store.setPriority('RA-10461', 'High', '');
      expect(last(get(store, 'RA-10461')).text).toBe(
        'Priority changed from Urgent to High by Priya Natarajan.',
      );
      expect(get(store, 'RA-10461').prioReason).toBe('affects 40 accounts');
    });

    it('assign moves New to In progress and logs assign or reassign', () => {
      const store = setup();
      expect(store.assign('RA-10485', 'group:EDI Support')).toEqual({
        text: 'RA-10485 assigned to EDI Support',
      });
      let t = get(store, 'RA-10485');
      expect(t.status).toBe('In progress');
      expect(last(t).text).toBe('Assigned to EDI Support.');
      store.assign('RA-10485', 'person:Tom Ruiz');
      t = get(store, 'RA-10485');
      expect(last(t).text).toBe('Reassigned from EDI Support to Tom Ruiz.');
      expect(store.assign('RA-10485', '')).toEqual({
        text: 'RA-10485 unassigned',
      });
      expect(get(store, 'RA-10485').status).toBe('In progress');
    });

    it('setStatus logs the change; unchanged is a no-op', () => {
      const store = setup();
      expect(store.setStatus('RA-10482', 'Awaiting ESCO')).toBeNull();
      expect(store.setStatus('RA-10482', 'Resolved')).toEqual({
        text: 'RA-10482 is now Resolved',
      });
      expect(last(get(store, 'RA-10482')).text).toBe(
        'Status changed from Awaiting ESCO to Resolved. ESCO notified in the portal and by email.',
      );
    });

    it('reopen sets In progress', () => {
      const store = setup();
      expect(store.reopen('RA-10471')).toEqual({
        text: 'RA-10471 is now In progress',
      });
      expect(get(store, 'RA-10471').status).toBe('In progress');
    });

    it('an unknown id changes nothing', () => {
      const store = setup();
      const before = store.tickets();
      expect(store.toggleFlag('RA-404')).toBeNull();
      expect(store.setPriority('RA-404', 'Low', '')).toBeNull();
      expect(store.assign('RA-404', 'group:EDI Support')).toBeNull();
      expect(store.setStatus('RA-404', 'Closed')).toBeNull();
      expect(
        store.send('RA-404', {
          text: 'x',
          mode: 'reply',
          alsoEmail: true,
          markAwaiting: false,
        }),
      ).toBeNull();
      expect(store.tickets()).toBe(before);
    });

    it('simulateCompanyReply picks my first In progress, then New, then none', () => {
      const store = setup();
      expect(store.simulateCompanyReply()).toEqual({
        text: 'Update: RA-10479 needs your reply.',
        tone: 'attention',
      });
      const t = get(store, 'RA-10479');
      expect(t.status).toBe('Awaiting ESCO');
      expect(t.messages.at(-2)).toMatchObject({
        role: 'company',
        who: 'Grace Liu',
        channel: 'email',
        text: 'We need the meter number for the third account to finish validation. Can you reply with it?',
      });
      expect(last(t).text).toBe(
        'Status changed to Awaiting ESCO. Notification sent in the portal and by email.',
      );
      expect(store.simulateCompanyReply()?.text).toBe(
        'Update: RA-10488 needs your reply.',
      );
      expect(store.simulateCompanyReply()).toEqual({
        text: 'No open tickets to update.',
      });
    });

    it('simulateIncoming prepends RA-10489 then RA-10490', () => {
      const store = setup();
      expect(store.simulateIncoming()).toEqual({
        text: 'New urgent ticket RA-10489 from Northgate Energy',
        tone: 'attention',
      });
      const t = store.tickets()[0];
      expect(t).toMatchObject({
        id: 'RA-10489',
        esco: 'Northgate Energy',
        type: 'Dispute',
        cat: 'Billing dispute',
        opco: 'CECONY',
        acct: '29031188870014',
        subject: 'Customer billed twice for supply in one cycle',
        escoPrio: 'Urgent',
        coPrio: 'Urgent',
        status: 'New',
        created: NOW,
        assignee: '',
        flagged: false,
      });
      expect(t.messages).toEqual([
        {
          role: 'esco',
          who: 'L. Chen',
          channel: 'portal',
          at: NOW,
          text: 'Customer shows two supply charges for the same period.',
          internal: false,
        },
      ]);
      store.simulateIncoming();
      expect(store.tickets()[0].id).toBe('RA-10490');
    });

    it('submitNew creates the ticket, opens it and shares nextId', () => {
      const store = setup();
      store.simulateIncoming(); // RA-10489
      store.setFilter('resolved');
      const input: NewTicketInput = {
        type: 'Inquiry',
        cat: 'Portal access',
        opco: 'O&R',
        acct: '715-400-22891',
        prio: 'High',
        subject: '  Need access  ',
        desc: '  New analyst needs access.  ',
        email: false,
      };
      const { id, notice } = store.submitNew(input);
      expect(id).toBe('RA-10490');
      expect(notice).toEqual({
        text: 'RA-10490 submitted. Confirmation sent in the portal.',
      });
      const t = store.tickets()[0];
      expect(t).toMatchObject({
        id: 'RA-10490',
        esco: 'Harbor Light Energy',
        type: 'Inquiry',
        cat: 'Portal access',
        opco: 'O&R',
        acct: '71540022891',
        subject: 'Need access',
        escoPrio: 'High',
        coPrio: 'High',
        status: 'New',
        assignee: '',
        flagged: false,
        byEmail: false,
      });
      expect(t.messages.map((m) => [m.who, m.channel, m.text])).toEqual([
        ['Dana Reyes', 'portal', 'New analyst needs access.'],
        [
          'System',
          'system',
          'Ticket received. Confirmation sent in the portal.',
        ],
      ]);
      expect(store.filter()).toBe('all');
      expect(store.openId()).toBe('RA-10490');
      expect(store.submitNew({ ...input, email: true }).notice.text).toBe(
        'RA-10491 submitted. Confirmation sent in the portal and by email.',
      );
      expect(last(store.tickets()[0]).text).toBe(
        'Ticket received. Confirmation sent in the portal and by email.',
      );
    });

    it('send: an ESCO reply on Awaiting ESCO goes back to In progress', () => {
      const store = setup();
      expect(
        store.send('RA-10482', {
          text: ' Rate code is RC-12. ',
          mode: 'reply',
          alsoEmail: true,
          markAwaiting: false,
        }),
      ).toEqual({ text: 'Reply sent in the portal and by email.' });
      const t = get(store, 'RA-10482');
      expect(t.status).toBe('In progress');
      expect(t.messages.at(-2)).toMatchObject({
        role: 'esco',
        who: 'Dana Reyes',
        channel: 'portal',
        text: 'Rate code is RC-12.',
        internal: false,
      });
      expect(last(t).text).toBe('ESCO replied. Status back to In progress.');
    });

    it('send: a Company reply can mark Awaiting ESCO; no email says portal only', () => {
      const store = setup();
      store.enter('company', 'queue');
      expect(
        store.send('RA-10461', {
          text: 'Which invoice?',
          mode: 'reply',
          alsoEmail: false,
          markAwaiting: true,
        }),
      ).toEqual({ text: 'Reply sent in the portal.' });
      const t = get(store, 'RA-10461');
      expect(t.messages.at(-2)).toMatchObject({
        role: 'company',
        who: 'Priya Natarajan',
      });
      expect(t.status).toBe('Awaiting ESCO');
      expect(last(t).text).toBe('Status changed to Awaiting ESCO.');
    });

    it('send: an internal note is internal, never emailed, never changes status', () => {
      const store = setup();
      store.enter('company', 'queue');
      expect(
        store.send('RA-10461', {
          text: 'Check with billing',
          mode: 'note',
          alsoEmail: true,
          markAwaiting: true,
        }),
      ).toEqual({ text: 'Internal note added.' });
      const t = get(store, 'RA-10461');
      expect(last(t)).toMatchObject({ internal: true, role: 'company' });
      expect(t.status).toBe('New');
    });

    it('send with blank text does nothing', () => {
      const store = setup();
      expect(
        store.send('RA-10482', {
          text: '   ',
          mode: 'reply',
          alsoEmail: true,
          markAwaiting: false,
        }),
      ).toBeNull();
      expect(get(store, 'RA-10482').status).toBe('Awaiting ESCO');
    });

    it('actions replace the ticket object so views recompute', () => {
      const store = setup();
      const before = get(store, 'RA-10482');
      const counts = store.navCounts();
      store.setStatus('RA-10482', 'Resolved');
      expect(get(store, 'RA-10482')).not.toBe(before);
      expect(before.status).toBe('Awaiting ESCO');
      expect(store.navCounts().open).toBe(counts.open - 1);
    });

    it('ages come from the construction-time now', () => {
      const store = setup();
      expect(get(store, 'RA-10482').created).toBe(NOW - 4 * DAY_MS);
    });
  });
});
