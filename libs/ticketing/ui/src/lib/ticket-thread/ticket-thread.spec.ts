import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Message } from '@ras/ticketing/domain';
import { TicketThread } from './ticket-thread';

const AT = Date.UTC(2026, 11, 6, 15, 0);
const MESSAGES: Message[] = [
  {
    role: 'esco',
    who: 'Dana Reyes',
    channel: 'portal',
    at: AT,
    text: 'Hi',
    internal: false,
  },
  {
    role: 'system',
    who: 'System',
    channel: 'system',
    at: AT,
    text: 'Assigned.',
    internal: false,
  },
  {
    role: 'company',
    who: 'Priya Natarajan',
    channel: 'email',
    at: AT,
    text: 'Thanks',
    internal: false,
  },
  {
    role: 'company',
    who: 'Priya Natarajan',
    channel: 'portal',
    at: AT,
    text: 'Check rate',
    internal: true,
  },
];

@Component({
  imports: [TicketThread],
  template: `<ras-ticket-thread
    [messages]="messages"
    [showInternal]="internal()"
  />`,
})
class Host {
  readonly messages = MESSAGES;
  readonly internal = signal(true);
}

describe('TicketThread', () => {
  function setup(internal = true) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.internal.set(internal);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const items = () =>
      Array.from(el.querySelectorAll('[data-role]')) as HTMLElement[];
    return { el, items };
  }

  it('is labelled Conversation', () => {
    const { el } = setup();
    expect(el.querySelector('[aria-label="Conversation"]')).not.toBeNull();
  });

  it('renders each variant with its colours and small corners', () => {
    const { items } = setup();
    const [esco, sys, co, note] = items();
    expect(esco.classList).toContain('bg-white');
    expect(co.classList).toContain('bg-primary-50');
    expect(co.classList).toContain('border-primary-100');
    expect(note.classList).toContain('bg-flag-50');
    expect(note.classList).toContain('border-flag-border');
    expect(sys.classList).toContain('bg-gray-50');
    expect(sys.classList).toContain('border-dashed');
    expect(sys.classList).toContain('text-xs');
    items().forEach((i) => expect(i.classList).toContain('rounded-sm'));
  });

  it('shows author, role label, channel badge and time', () => {
    const { items } = setup();
    const [esco, sys, co, note] = items();
    expect(esco.textContent).toContain('Dana Reyes');
    expect(esco.textContent).toContain('ESCO');
    expect(esco.textContent).toContain('Portal');
    expect(co.textContent).toContain('Con Edison');
    expect(co.textContent).toContain('✉ Email');
    expect(note.textContent).toContain('Internal note');
    expect(sys.querySelector('[data-part="channel"]')).toBeNull();
    expect(esco.textContent).toMatch(/Dec \d+, \d+:\d\d [AP]M/);
  });

  it('hides internal notes when asked', () => {
    const { items } = setup(false);
    expect(items().length).toBe(3);
    expect(items().some((i) => i.textContent?.includes('Check rate'))).toBe(
      false,
    );
  });
});
