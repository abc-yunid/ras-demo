import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TICKETING_CLOCK, TicketStore } from '@ras/ticketing/data-access';
import { HeaderControls } from './header-controls';

describe('HeaderControls', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: TICKETING_CLOCK,
          useValue: () => Date.UTC(2026, 11, 10, 12),
        },
      ],
    });
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(HeaderControls);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, navigate, store: TestBed.inject(TicketStore) };
  }

  it('labels the opco select and writes it to the store', () => {
    const { el, store } = setup();
    const label = el.querySelector('label') as HTMLLabelElement;
    expect(label.textContent).toContain('Operating company');
    const select = el.querySelector('select') as HTMLSelectElement;
    expect(select.getAttribute('aria-label')).toBe('Operating company');
    select.value = 'CECONY';
    select.dispatchEvent(new Event('change'));
    expect(store.opco()).toBe('CECONY');
  });

  it('navigates to the role home from the View as toggle', () => {
    const { el, navigate } = setup();
    expect(el.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'View as',
    );
    const buttons = Array.from(el.querySelectorAll('button'));
    buttons[1].click();
    expect(navigate).toHaveBeenCalledWith('/company/queue');
  });

  it('shows the persona for the role, the avatar hidden from AT', () => {
    const { fixture, el, store } = setup();
    const avatar = el.querySelector('[data-part="avatar"]') as HTMLElement;
    expect(avatar.textContent?.trim()).toBe('HL');
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
    expect(avatar.classList).toContain('bg-primary-50');
    expect(avatar.classList).toContain('text-primary-dark');
    store.enter('company', 'queue');
    fixture.detectChanges();
    expect(avatar.textContent?.trim()).toBe('PN');
  });
});
