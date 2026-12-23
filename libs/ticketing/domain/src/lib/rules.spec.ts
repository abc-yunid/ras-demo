import { DAY_MS, Escalation, Ticket } from './model';
import {
  ageDays,
  ageLabel,
  assigneeLabel,
  autoEscalationText,
  canRequestEscalation,
  bucketOf,
  handledBy,
  isEscalated,
  isNearTarget,
  isOpen,
  isOverdue,
  lastUpdate,
  maskAccount,
  needsEsco,
  needsEscoAction,
  shouldAutoEscalate,
} from './rules';
import { daysAgo, HOUR_MS, makeTicket, NOW } from './testing';

describe('status rules', () => {
  it('isOpen is false only for Resolved and Closed', () => {
    expect(isOpen(makeTicket({ status: 'New' }))).toBe(true);
    expect(isOpen(makeTicket({ status: 'In progress' }))).toBe(true);
    expect(isOpen(makeTicket({ status: 'Awaiting ESCO' }))).toBe(true);
    expect(isOpen(makeTicket({ status: 'Resolved' }))).toBe(false);
    expect(isOpen(makeTicket({ status: 'Closed' }))).toBe(false);
  });

  it('needsEsco is true only for Awaiting ESCO', () => {
    expect(needsEsco(makeTicket({ status: 'Awaiting ESCO' }))).toBe(true);
    expect(needsEsco(makeTicket({ status: 'In progress' }))).toBe(false);
  });

  it.each<[string, Partial<Ticket>, boolean]>([
    [
      'awaiting the ESCO, not urgent',
      { status: 'Awaiting ESCO', escoPrio: 'Medium' },
      true,
    ],
    ['Urgent and open', { status: 'New', escoPrio: 'Urgent' }, true],
    ['Urgent and Resolved', { status: 'Resolved', escoPrio: 'Urgent' }, false],
    ['Urgent and Closed', { status: 'Closed', escoPrio: 'Urgent' }, false],
    [
      'High and In progress',
      { status: 'In progress', escoPrio: 'High' },
      false,
    ],
    [
      'Urgent to the Company only',
      { status: 'In progress', escoPrio: 'Medium', coPrio: 'Urgent' },
      false,
    ],
  ])('needsEscoAction: %s', (_, over, expected) => {
    expect(needsEscoAction(makeTicket(over))).toBe(expected);
  });
});

describe('age', () => {
  it('ageDays is fractional days since created', () => {
    expect(ageDays(makeTicket({ created: NOW - 36 * HOUR_MS }), NOW)).toBe(1.5);
  });

  it.each([
    [5 * HOUR_MS, '5h'],
    [0.01 * HOUR_MS, '1h'],
    [23.4 * HOUR_MS, '23h'],
    [DAY_MS, '1d'],
    [4.9 * DAY_MS, '4d'],
  ])('ageLabel at %dms is %s', (age, label) => {
    expect(ageLabel(makeTicket({ created: NOW - age }), NOW)).toBe(label);
  });
});

describe('targets', () => {
  it('isOverdue is strictly past the coPrio target', () => {
    expect(
      isOverdue(makeTicket({ coPrio: 'High', created: daysAgo(3) }), NOW),
    ).toBe(false);
    expect(
      isOverdue(makeTicket({ coPrio: 'High', created: daysAgo(3) - 1 }), NOW),
    ).toBe(true);
    expect(
      isOverdue(
        makeTicket({ coPrio: 'Low', status: 'Resolved', created: daysAgo(30) }),
        NOW,
      ),
    ).toBe(false);
  });

  it('isNearTarget is past 70% of the target and not overdue', () => {
    const at = (d: number) =>
      makeTicket({ coPrio: 'Medium', created: NOW - d });
    // 0.7 × 7 days is 4.8999… in floating point, as in the prototype.
    expect(isNearTarget(at(4.89 * DAY_MS), NOW)).toBe(false);
    expect(isNearTarget(at(4.9 * DAY_MS + 1), NOW)).toBe(true);
    expect(isNearTarget(at(7 * DAY_MS + 1), NOW)).toBe(false); // overdue
    expect(
      isNearTarget(
        makeTicket({ coPrio: 'Medium', status: 'Closed', created: daysAgo(6) }),
        NOW,
      ),
    ).toBe(false);
  });

  it.each([
    [2.99, 1],
    [3, 2],
    [7.99, 2],
    [8, 3],
    [14.99, 3],
    [15, 4],
  ])('bucketOf at %d days is %d', (d, b) => {
    expect(bucketOf(makeTicket({ created: daysAgo(d) }), NOW)).toBe(b);
  });
});

describe('display helpers', () => {
  it('maskAccount', () => {
    expect(maskAccount(makeTicket({ acct: '' }), false)).toBe('—');
    expect(maskAccount(makeTicket({ acct: '' }), true)).toBe('—');
    expect(maskAccount(makeTicket({ acct: '29018834500012' }), true)).toBe(
      '29018834500012',
    );
    expect(maskAccount(makeTicket({ acct: '29018834500012' }), false)).toBe(
      '•••• 0012',
    );
  });

  it('assigneeLabel', () => {
    expect(assigneeLabel('')).toBe('Unassigned');
    expect(assigneeLabel('person:Priya Natarajan')).toBe('Priya Natarajan');
    expect(assigneeLabel('group:EDI Support')).toBe('EDI Support');
  });

  it('handledBy', () => {
    expect(handledBy(makeTicket({ assignee: 'group:EDI Support' }))).toBe(
      'EDI Support',
    );
    expect(handledBy(makeTicket({ assignee: 'person:Marcus Bell' }))).toBe(
      'Retail Choice team',
    );
    expect(handledBy(makeTicket({ assignee: '' }))).toBe('Awaiting assignment');
  });

  it('lastUpdate is the last message time', () => {
    const t = makeTicket();
    const later = { ...t.messages[0], at: NOW };
    expect(lastUpdate({ ...t, messages: [...t.messages, later] })).toBe(NOW);
  });
});

describe('escalation rules', () => {
  const rec = (over: Partial<Escalation> = {}): Escalation => ({
    state: 'escalated',
    source: 'auto',
    at: NOW,
    ...over,
  });
  const overdue = (over: Parameters<typeof makeTicket>[0] = {}) =>
    makeTicket({ coPrio: 'High', created: daysAgo(4), ...over });

  it('isEscalated: active states on an open ticket only', () => {
    expect(isEscalated(makeTicket({ escalation: rec() }))).toBe(true);
    expect(
      isEscalated(makeTicket({ escalation: rec({ state: 'acknowledged' }) })),
    ).toBe(true);
    expect(
      isEscalated(makeTicket({ escalation: rec({ state: 'deescalated' }) })),
    ).toBe(false);
    expect(isEscalated(makeTicket())).toBe(false);
    expect(
      isEscalated(makeTicket({ status: 'Resolved', escalation: rec() })),
    ).toBe(false);
    expect(
      isEscalated(makeTicket({ status: 'Closed', escalation: rec() })),
    ).toBe(false);
  });

  it('shouldAutoEscalate: past target with no record, at the boundary', () => {
    const high = (created: number) => makeTicket({ coPrio: 'High', created });
    expect(shouldAutoEscalate(high(NOW - 3 * DAY_MS), NOW)).toBe(false);
    expect(shouldAutoEscalate(high(NOW - 3 * DAY_MS - 1), NOW)).toBe(true);
    expect(
      shouldAutoEscalate(
        overdue({ escalation: rec({ state: 'deescalated' }) }),
        NOW,
      ),
    ).toBe(false);
    expect(shouldAutoEscalate(overdue({ status: 'Resolved' }), NOW)).toBe(
      false,
    );
  });

  it('canRequestEscalation: past target and no active ESCO request', () => {
    const req = { at: NOW, reason: 'x' };
    expect(canRequestEscalation(overdue(), NOW)).toBe(true);
    expect(canRequestEscalation(overdue({ escalation: rec() }), NOW)).toBe(
      true,
    );
    expect(
      canRequestEscalation(
        overdue({ escalation: rec({ state: 'acknowledged' }) }),
        NOW,
      ),
    ).toBe(true);
    expect(
      canRequestEscalation(
        overdue({ escalation: rec({ escoRequest: req }) }),
        NOW,
      ),
    ).toBe(false);
    expect(
      canRequestEscalation(
        overdue({
          escalation: rec({ state: 'deescalated', escoRequest: req }),
        }),
        NOW,
      ),
    ).toBe(true);
    expect(
      canRequestEscalation(
        makeTicket({ coPrio: 'High', created: daysAgo(2) }),
        NOW,
      ),
    ).toBe(false);
  });

  it('autoEscalationText names the target and the group', () => {
    expect(autoEscalationText(makeTicket({ coPrio: 'Urgent' }))).toBe(
      'Auto-escalated: past 1-day target for Urgent. Moved to Retail Choice – Escalations.',
    );
    expect(autoEscalationText(makeTicket({ coPrio: 'High' }))).toBe(
      'Auto-escalated: past 3-day target for High. Moved to Retail Choice – Escalations.',
    );
  });
});
