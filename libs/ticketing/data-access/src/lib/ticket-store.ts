import { computed, inject, Injectable, Signal, signal } from '@angular/core';
import {
  accountDigits,
  assigneeLabel,
  autoEscalationText,
  Bucket,
  bucketStats,
  canRequestEscalation,
  companyTiles,
  DEFAULT_SORT,
  Escalation,
  ESCALATION_GROUP,
  escoTiles,
  Filter,
  filterRows,
  isEscalated,
  ME_ESCO,
  Message,
  navCounts,
  NewTicketInput,
  nextSort,
  OpcoFilter,
  Priority,
  ReplyMode,
  Role,
  shouldAutoEscalate,
  Sort,
  SortKey,
  sortTickets,
  Status,
  Ticket,
  View,
  visible,
} from '@ras/ticketing/domain';
import { TICKETING_CLOCK } from './clock';
import { buildMockTickets } from './mock-tickets';

/** What an action wants the user told. The feature layer shows it as a toast. */
export interface Notice {
  text: string;
  tone?: 'attention';
}

export interface SendInput {
  text: string;
  mode: ReplyMode;
  alsoEmail: boolean;
  markAwaiting: boolean;
}

const COMPANY_USER = 'Priya Natarajan';
const ESCO_USER = 'Dana Reyes';
const ESCALATED_TO = `group:${ESCALATION_GROUP}`;

function presetFor(view: View): Filter {
  return view === 'flagged' ? 'flagged' : view === 'action' ? 'action' : 'all';
}

/**
 * The prototype's `tickets` and `state` as signals. Every action replaces the
 * ticket object it changes, so `computed()` views and an open drawer re-render.
 */
@Injectable({ providedIn: 'root' })
export class TicketStore {
  private readonly clock = inject(TICKETING_CLOCK);
  /** Captured once, like the prototype's NOW: ages and mock data use it. */
  readonly now: number = this.clock();

  // `clock` and `now` stay declared above `_tickets`: the initialiser needs them.
  private readonly _tickets = signal<readonly Ticket[]>(
    buildMockTickets(this.now).map((t) => this.autoEscalate(t)),
  );
  private readonly _role = signal<Role>('esco');
  private readonly _view = signal<View>('mine');
  private readonly _opco = signal<OpcoFilter>('ALL');
  private readonly _q = signal('');
  private readonly _filter = signal<Filter>('all');
  private readonly _bucket = signal<Bucket | null>(null);
  private readonly _sort = signal<Sort>(DEFAULT_SORT);
  private readonly _openId = signal<string | null>(null);
  private readonly _revealed = signal<ReadonlySet<string>>(new Set());
  private readonly _replyMode = signal<ReplyMode>('reply');
  private nextId = 10489;

  readonly tickets = this._tickets.asReadonly();
  readonly role = this._role.asReadonly();
  readonly view = this._view.asReadonly();
  readonly opco = this._opco.asReadonly();
  readonly q = this._q.asReadonly();
  readonly filter = this._filter.asReadonly();
  readonly bucket = this._bucket.asReadonly();
  readonly sort = this._sort.asReadonly();
  readonly openId = this._openId.asReadonly();
  readonly revealed = this._revealed.asReadonly();
  readonly replyMode = this._replyMode.asReadonly();

  readonly visible = computed(() =>
    visible(this._tickets(), {
      role: this._role(),
      opco: this._opco(),
      q: this._q(),
    }),
  );

  readonly rows = computed(() =>
    sortTickets(
      filterRows(
        this.visible(),
        {
          role: this._role(),
          filter: this._filter(),
          bucket: this._bucket(),
        },
        this.now,
      ),
      this._view() === 'aging' ? DEFAULT_SORT : this._sort(),
      this.now,
    ),
  );

  readonly navCounts = computed(() => navCounts(this.visible(), this.now));
  readonly escoTiles = computed(() => escoTiles(this.visible()));
  readonly companyTiles = computed(() =>
    companyTiles(this.visible(), this.now),
  );
  readonly buckets = computed(() => bucketStats(this.visible(), this.now));
  readonly openTicket = computed(() => {
    const id = this._openId();
    return id ? (this._tickets().find((t) => t.id === id) ?? null) : null;
  });

  private readonly bySignal = new Map<string, Signal<Ticket | undefined>>();

  /** A live view of one ticket, memoised per id. */
  ticket(id: string): Signal<Ticket | undefined> {
    let s = this.bySignal.get(id);
    if (!s) {
      s = computed(() => this._tickets().find((t) => t.id === id));
      this.bySignal.set(id, s);
    }
    return s;
  }

  /* ── navigation and view state ─────────────────────────── */

  /** The prototype's go() and setRole() resets, applied on every route entry. */
  enter(role: Role, view: View): void {
    const roleChanged = role !== this._role();
    this._role.set(role);
    this._view.set(view);
    this._filter.set(presetFor(view));
    this._bucket.set(null);
    if (view === 'aging') this._sort.set(DEFAULT_SORT);
    if (roleChanged) {
      this._q.set('');
      this._openId.set(null);
    }
  }

  setOpco(opco: OpcoFilter): void {
    this._opco.set(opco);
  }

  setQuery(q: string): void {
    this._q.set(q);
  }

  setFilter(filter: Filter): void {
    this._filter.set(filter);
  }

  /** Clicking the active tile (other than All) goes back to All. */
  toggleTile(filter: Filter): void {
    this._filter.update((f) =>
      f === filter && filter !== 'all' ? 'all' : filter,
    );
  }

  toggleBucket(bucket: Bucket): void {
    this._bucket.update((b) => (b === bucket ? null : bucket));
  }

  /** The Aging view keeps age descending, as the prototype re-forces it on every render. */
  sortBy(key: SortKey): void {
    if (this._view() === 'aging') return;
    this._sort.update((s) => nextSort(s, key));
  }

  open(id: string): void {
    this._openId.set(id);
    this._replyMode.set('reply');
  }

  close(): void {
    this._openId.set(null);
  }

  toggleReveal(id: string): void {
    this._revealed.update((set) => {
      const next = new Set(set);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  setReplyMode(mode: ReplyMode): void {
    this._replyMode.set(mode);
  }

  /* ── actions ────────────────────────────────────────────── */

  toggleFlag(id: string): Notice | null {
    const t = this.find(id);
    if (!t) return null;
    const flagged = !t.flagged;
    this.replace(
      this.log(
        { ...t, flagged },
        `${flagged ? 'Flagged' : 'Unflagged'} for prioritization.`,
      ),
    );
    return {
      text: `${id}${flagged ? ' flagged for prioritization' : ' flag removed'}`,
    };
  }

  setPriority(id: string, priority: Priority, reason: string): Notice | null {
    const t = this.find(id);
    if (!t || t.coPrio === priority) return null;
    const next = this.log(
      { ...t, coPrio: priority, prioReason: reason || t.prioReason },
      `Priority changed from ${t.coPrio} to ${priority}${reason ? ` · Reason: ${reason}` : ''} by ${COMPANY_USER}.`,
    );
    return this.commit(next, `${id} priority set to ${priority}`);
  }

  assign(id: string, assignee: string): Notice | null {
    const t = this.find(id);
    if (!t) return null;
    const status: Status =
      t.status === 'New' && assignee ? 'In progress' : t.status;
    const text = t.assignee
      ? `Reassigned from ${assigneeLabel(t.assignee)} to ${assigneeLabel(assignee)}.`
      : `Assigned to ${assigneeLabel(assignee)}.`;
    this.replace(this.log({ ...t, assignee, status }, text));
    return {
      text: assignee
        ? `${id} assigned to ${assigneeLabel(assignee)}`
        : `${id} unassigned`,
    };
  }

  setStatus(id: string, status: Status): Notice | null {
    const t = this.find(id);
    if (!t || t.status === status) return null;
    const next = this.log(
      { ...t, status },
      `Status changed from ${t.status} to ${status}. ESCO notified in the portal and by email.`,
    );
    return this.commit(next, `${id} is now ${status}`);
  }

  reopen(id: string): Notice | null {
    return this.setStatus(id, 'In progress');
  }

  /** ESCO: ask for escalation with a reason (D5). */
  requestEscalation(id: string, reason: string): Notice | null {
    const t = this.find(id);
    const why = reason.trim();
    if (!t || !why || !canRequestEscalation(t, this.now)) return null;
    const at = this.clock();
    const escoRequest = { at, reason: why };
    const active = isEscalated(t) && t.escalation;
    // A request with no active escalation writes a fresh record (spec §2.1).
    const escalation: Escalation = active
      ? { ...active, escoRequest }
      : { state: 'escalated', source: 'esco', at, escoRequest };
    const assignee = active ? t.assignee : ESCALATED_TO;
    this.replace(
      this.log(
        { ...t, escalation, assignee },
        `Escalation requested by ${ESCO_USER} · Reason: ${why}. Con Edison notified in the portal and by email.`,
      ),
    );
    return {
      text: `${id} escalation requested. Con Edison notified in the portal and by email.`,
      tone: 'attention',
    };
  }

  /** Company: acknowledge an escalation that is not yet acknowledged (D6). */
  acknowledgeEscalation(id: string): Notice | null {
    const t = this.find(id);
    if (!t?.escalation || !isEscalated(t) || t.escalation.state !== 'escalated')
      return null;
    const escalation: Escalation = {
      ...t.escalation,
      state: 'acknowledged',
      ack: { by: COMPANY_USER, at: this.clock() },
    };
    this.replace(
      this.log(
        { ...t, escalation },
        `Escalation acknowledged by ${COMPANY_USER}.`,
      ),
    );
    return { text: `${id} escalation acknowledged` };
  }

  /** Company: de-escalate with a reason; the assignee stays (D6). */
  deescalate(id: string, reason: string): Notice | null {
    const t = this.find(id);
    const why = reason.trim();
    if (!t?.escalation || !isEscalated(t) || !why) return null;
    const escalation: Escalation = {
      ...t.escalation,
      state: 'deescalated',
      deescalation: { by: COMPANY_USER, at: this.clock(), reason: why },
    };
    this.replace(
      this.log(
        { ...t, escalation },
        `De-escalated by ${COMPANY_USER} · Reason: ${why}.`,
      ),
    );
    return { text: `${id} de-escalated` };
  }

  simulateCompanyReply(): Notice {
    const all = this._tickets();
    const t =
      all.find((x) => x.esco === ME_ESCO && x.status === 'In progress') ??
      all.find((x) => x.esco === ME_ESCO && x.status === 'New');
    if (!t) return { text: 'No open tickets to update.' };
    const reply = this.message(
      'company',
      'Grace Liu',
      'email',
      'We need the meter number for the third account to finish validation. Can you reply with it?',
    );
    this.replace(
      this.log(
        { ...t, status: 'Awaiting ESCO', messages: [...t.messages, reply] },
        'Status changed to Awaiting ESCO. Notification sent in the portal and by email.',
      ),
    );
    return { text: `Update: ${t.id} needs your reply.`, tone: 'attention' };
  }

  simulateIncoming(): Notice {
    const at = this.clock();
    const t: Ticket = {
      id: `RA-${this.nextId++}`,
      esco: 'Northgate Energy',
      type: 'Dispute',
      cat: 'Billing dispute',
      opco: 'CECONY',
      acct: '29031188870014',
      subject: 'Customer billed twice for supply in one cycle',
      escoPrio: 'Urgent',
      coPrio: 'Urgent',
      prioReason: '',
      status: 'New',
      created: at,
      assignee: '',
      flagged: false,
      messages: [
        this.message(
          'esco',
          'L. Chen',
          'portal',
          'Customer shows two supply charges for the same period.',
          at,
        ),
      ],
    };
    this._tickets.update((ts) => [t, ...ts]);
    return {
      text: `New urgent ticket ${t.id} from Northgate Energy`,
      tone: 'attention',
    };
  }

  submitNew(input: NewTicketInput): { id: string; notice: Notice } {
    const at = this.clock();
    const where = input.email
      ? ' in the portal and by email.'
      : ' in the portal.';
    const t: Ticket = {
      id: `RA-${this.nextId++}`,
      esco: ME_ESCO,
      type: input.type,
      cat: input.cat,
      opco: input.opco,
      acct: accountDigits(input.acct),
      subject: input.subject.trim(),
      escoPrio: input.prio,
      coPrio: input.prio,
      prioReason: '',
      status: 'New',
      created: at,
      assignee: '',
      flagged: false,
      byEmail: input.email,
      messages: [
        this.message('esco', ESCO_USER, 'portal', input.desc.trim(), at),
        this.message(
          'system',
          'System',
          'system',
          `Ticket received. Confirmation sent${where}`,
          at,
        ),
      ],
    };
    this._tickets.update((ts) => [t, ...ts]);
    this._filter.set('all');
    this._openId.set(t.id);
    return {
      id: t.id,
      notice: { text: `${t.id} submitted. Confirmation sent${where}` },
    };
  }

  send(id: string, input: SendInput): Notice | null {
    const t = this.find(id);
    const text = input.text.trim();
    if (!t || !text) return null;
    const company = this._role() === 'company';
    const note = company && input.mode === 'note';
    const email = !note && input.alsoEmail;
    let next: Ticket = {
      ...t,
      messages: [
        ...t.messages,
        this.message(
          company ? 'company' : 'esco',
          company ? COMPANY_USER : ESCO_USER,
          'portal',
          text,
          this.clock(),
          note,
        ),
      ],
    };
    if (!company && next.status === 'Awaiting ESCO')
      next = this.log(
        { ...next, status: 'In progress' },
        'ESCO replied. Status back to In progress.',
      );
    if (company && !note && input.markAwaiting)
      next = this.log(
        { ...next, status: 'Awaiting ESCO' },
        'Status changed to Awaiting ESCO.',
      );
    this.replace(next);
    return {
      text: note
        ? 'Internal note added.'
        : `Reply sent in the portal${email ? ' and by email.' : '.'}`,
    };
  }

  /* ── helpers ────────────────────────────────────────────── */

  private find(id: string): Ticket | undefined {
    return this._tickets().find((t) => t.id === id);
  }

  /** Routes an overdue, never-escalated ticket to the escalation group (D2–D4). Status is untouched (D3). */
  private autoEscalate(t: Ticket): Ticket {
    if (!shouldAutoEscalate(t, this.now)) return t;
    return this.log(
      {
        ...t,
        escalation: { state: 'escalated', source: 'auto', at: this.clock() },
        assignee: ESCALATED_TO,
      },
      autoEscalationText(t),
    );
  }

  /** Replaces the ticket after auto-escalating it if due, and says so in the notice. */
  private commit(next: Ticket, text: string): Notice {
    const escalated = this.autoEscalate(next);
    this.replace(escalated);
    return escalated === next
      ? { text }
      : { text: `${text} · auto-escalated`, tone: 'attention' };
  }

  private replace(next: Ticket): void {
    this._tickets.update((ts) => ts.map((t) => (t.id === next.id ? next : t)));
  }

  private message(
    role: Message['role'],
    who: string,
    channel: Message['channel'],
    text: string,
    at = this.clock(),
    internal = false,
  ): Message {
    return { role, who, channel, at, text, internal };
  }

  /** Appends a system message stamped with the clock at call time. */
  private log(t: Ticket, text: string): Ticket {
    return {
      ...t,
      messages: [
        ...t.messages,
        this.message('system', 'System', 'system', text),
      ],
    };
  }
}
