import { OpCo, Priority, TicketType } from './model';

export interface NewTicketInput {
  type: TicketType;
  cat: string;
  opco: OpCo;
  acct: string;
  prio: Priority;
  subject: string;
  desc: string;
  email: boolean;
}

export type NewTicketField = 'cat' | 'acct' | 'subject' | 'desc';
/** Keys appear in focus order: cat, acct, subject, desc. */
export type NewTicketErrors = Partial<Record<NewTicketField, string>>;

export const accountDigits = (acct: string): string => acct.replace(/\D/g, '');

/** The prototype's submit rules (line 512): the account is optional. */
export function validateNewTicket(input: NewTicketInput): NewTicketErrors {
  const errors: NewTicketErrors = {};
  if (!input.cat) errors.cat = 'Choose a category.';
  const acct = accountDigits(input.acct);
  if (acct && acct.length !== 11 && acct.length !== 15)
    errors.acct = 'Enter an 11-digit or 15-digit account number.';
  if (input.subject.trim().length < 5)
    errors.subject = 'Add a subject of at least 5 characters.';
  if (input.desc.trim().length < 10)
    errors.desc = 'Describe the issue in a sentence or two.';
  return errors;
}
