import { accountDigits, NewTicketInput, validateNewTicket } from './new-ticket';

const EMPTY: NewTicketInput = {
  type: 'Dispute',
  cat: '',
  opco: 'CECONY',
  acct: '',
  prio: 'Medium',
  subject: '',
  desc: '',
  email: true,
};
const VALID: NewTicketInput = {
  ...EMPTY,
  cat: 'Billing dispute',
  subject: 'Double charge',
  desc: 'Customer billed twice in March.',
};

describe('validateNewTicket', () => {
  it('an empty form has three errors: an empty account is valid', () => {
    expect(validateNewTicket(EMPTY)).toEqual({
      cat: 'Choose a category.',
      subject: 'Add a subject of at least 5 characters.',
      desc: 'Describe the issue in a sentence or two.',
    });
  });

  it('lists errors in focus order: cat, acct, subject, desc', () => {
    expect(Object.keys(validateNewTicket({ ...EMPTY, acct: '123' }))).toEqual([
      'cat',
      'acct',
      'subject',
      'desc',
    ]);
  });

  it('a valid form has no errors', () => {
    expect(validateNewTicket(VALID)).toEqual({});
  });

  it.each([
    ['123', false],
    ['71540022891', true],
    ['715400228912', false],
    ['290-188-345-00012', false], // 14 digits
    ['290-188-345-000123', true], // 15 digits after stripping
    ['29018834500012', false],
    ['290188345000123', true],
    ['abc', true], // no digits left: empty, so valid
  ])('account %s valid=%s', (acct, ok) => {
    const errors = validateNewTicket({ ...VALID, acct });
    expect(errors.acct === undefined).toBe(ok);
    if (!ok)
      expect(errors.acct).toBe('Enter an 11-digit or 15-digit account number.');
  });

  it('trims the subject and description before counting', () => {
    expect(validateNewTicket({ ...VALID, subject: '  abcd ' }).subject).toBe(
      'Add a subject of at least 5 characters.',
    );
    expect(validateNewTicket({ ...VALID, subject: 'abcde' }).subject).toBe(
      undefined,
    );
    expect(validateNewTicket({ ...VALID, desc: ' 123456789 ' }).desc).toBe(
      'Describe the issue in a sentence or two.',
    );
    expect(validateNewTicket({ ...VALID, desc: '1234567890' }).desc).toBe(
      undefined,
    );
  });
});

describe('accountDigits', () => {
  it('strips everything but digits', () => {
    expect(accountDigits('290-188 345.00012')).toBe('29018834500012');
    expect(accountDigits('')).toBe('');
  });
});
