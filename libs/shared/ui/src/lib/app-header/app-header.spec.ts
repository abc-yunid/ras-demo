import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppHeader } from './app-header';

@Component({
  imports: [AppHeader],
  template: `
    <ras-app-header
      logoSrc="/brand/conedison-logo.png"
      wordmark="conEdison"
      product="Retail Access Portal"
    >
      <span id="right">Dana Reyes</span>
    </ras-app-header>
  `,
})
class Host {}

describe('AppHeader', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('is a banner with the brand-cyan bottom rule', () => {
    const header = render().querySelector('header') as HTMLElement;
    expect(header.classList).toContain('border-b-3');
    expect(header.classList).toContain('border-brand-cyan');
  });

  it('labels the home link and keeps the logo decorative', () => {
    const el = render();
    const link = el.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('aria-label')).toBe(
      'conEdison Retail Access Portal home',
    );
    expect(link.getAttribute('href')).toBe('/');
    const img = link.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('src')).toBe('/brand/conedison-logo.png');
  });

  it('shows the wordmark as AA text, not brand-cyan', () => {
    const el = render();
    const wordmark = Array.from(el.querySelectorAll('span'))
      .filter((s) => s.textContent?.trim() === 'conEdison')
      .pop() as HTMLElement;
    expect(wordmark.classList).toContain('text-primary-dark');
    expect(el.textContent).toContain('Retail Access Portal');
  });

  it('projects the right-hand content after the brand', () => {
    const el = render();
    const right = el.querySelector('#right') as HTMLElement;
    expect(right).not.toBeNull();
    const link = el.querySelector('a') as HTMLElement;
    expect(
      link.compareDocumentPosition(right) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
