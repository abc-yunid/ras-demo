/** Ticketing domain types and constants. Pure TypeScript: no Angular, no RxJS. */

export type Role = 'esco' | 'company';
/** In sort and progress order. */
export type Status =
  'New' | 'In progress' | 'Awaiting ESCO' | 'Resolved' | 'Closed';
export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low';
export type TicketType = 'Dispute' | 'Inquiry';
export type OpCo = 'CECONY' | 'O&R';
export type OpcoFilter = 'ALL' | OpCo;

export interface Message {
  role: 'esco' | 'company' | 'system';
  who: string;
  channel: 'portal' | 'email' | 'system';
  at: number;
  text: string;
  internal: boolean;
}

export interface Ticket {
  id: string;
  esco: string;
  type: TicketType;
  cat: string;
  opco: OpCo;
  acct: string;
  subject: string;
  escoPrio: Priority;
  coPrio: Priority;
  prioReason: string;
  status: Status;
  created: number;
  /** '' (unassigned), 'person:<name>' or 'group:<name>'. */
  assignee: string;
  flagged: boolean;
  byEmail?: boolean;
  messages: Message[];
  /** Undefined = never escalated. */
  escalation?: Escalation;
}

export type EscalationState = 'escalated' | 'acknowledged' | 'deescalated';

export interface Escalation {
  state: EscalationState;
  /** What escalated it first. */
  source: 'auto' | 'esco';
  /** When it became escalated (store clock). */
  at: number;
  /** Set when the ESCO asked for it (with or without an earlier auto escalation). */
  escoRequest?: { at: number; reason: string };
  ack?: { by: string; at: number };
  deescalation?: { by: string; at: number; reason: string };
}

/** The drawer composer: a reply, or a Company-only internal note. */
export type ReplyMode = 'reply' | 'note';

export type View = 'mine' | 'action' | 'new' | 'queue' | 'flagged' | 'aging';
export type Filter =
  | 'all'
  | 'action'
  | 'resolved'
  | 'urgent'
  | 'flagged'
  | 'unassigned'
  | 'overdue'
  | 'escalated';
export type Bucket = 1 | 2 | 3 | 4;
export type SortKey =
  | 'age'
  | 'coPrio'
  | 'escoPrio'
  | 'status'
  | 'updated'
  | 'flag'
  | 'id'
  | 'subject'
  | 'assignee';
export interface Sort {
  key: SortKey;
  dir: 1 | -1;
}

export const ME_ESCO = 'Harbor Light Energy';
/** The team lead's queue that past-target tickets are routed to. */
export const ESCALATION_GROUP = 'Retail Choice – Escalations';
export const GROUPS = [
  'Retail Choice – Billing',
  'Retail Choice – Enrollments',
  'Billing Operations',
  'EDI Support',
  'Meter Data Services',
  ESCALATION_GROUP,
] as const;
export const PEOPLE = [
  'Priya Natarajan',
  'Marcus Bell',
  'Lena Okafor',
  'Tom Ruiz',
  'Grace Liu',
] as const;
export const STATUSES: readonly Status[] = [
  'New',
  'In progress',
  'Awaiting ESCO',
  'Resolved',
  'Closed',
];
export const PRIORITIES: readonly Priority[] = [
  'Urgent',
  'High',
  'Medium',
  'Low',
];
/** Target age in days per Company priority. */
export const SLA_DAYS: Readonly<Record<Priority, number>> = {
  Urgent: 1,
  High: 3,
  Medium: 7,
  Low: 14,
};
export const CATEGORIES = [
  'Billing dispute',
  'Rate-ready / POR charges',
  'Enrollment or drop',
  'Usage and interval data',
  'Invoice question',
  'Portal access',
  'Other inquiry',
] as const;
export const DAY_MS = 86_400_000;
export const BUCKET_LABELS: Readonly<Record<Bucket, string>> = {
  1: '0–2 days',
  2: '3–7 days',
  3: '8–14 days',
  4: '15+ days',
};
export const DEFAULT_SORT: Sort = { key: 'age', dir: -1 };
