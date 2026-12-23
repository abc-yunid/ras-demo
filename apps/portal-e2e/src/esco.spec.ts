import { expect, test } from '@playwright/test';

const ticketRows = (page: import('@playwright/test').Page) =>
  page.getByRole('row', { name: /^RA-\d+,/ });

test('the shell keeps the canvas token and shows the ribbon, logo and skip link', async ({
  page,
}) => {
  await page.goto('/company/aging');

  // Body uses the canvas token (#E6E6E6); proves Tailwind + theme.css compiled.
  const bg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(bg).toBe('rgb(230, 230, 230)');

  await expect(page.getByRole('note')).toHaveText(
    'Prototype · sample data only · not a live Con Edison system',
  );
  await expect(
    page.getByRole('link', { name: 'conEdison Retail Access Portal home' }),
  ).toBeVisible();

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('ESCO: counts, tile filter, search, reply and focus return', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'My tickets' }),
  ).toBeVisible();

  await expect(
    page.getByRole('button', { name: /^\d+ Open tickets$/ }),
  ).toContainText('3');
  const needsReply = page.getByRole('button', { name: /^\d+ Needs my reply$/ });
  await expect(needsReply).toContainText('1');
  await expect(ticketRows(page)).toHaveCount(4);

  await needsReply.click();
  await expect(needsReply).toHaveAttribute('aria-pressed', 'true');
  await expect(ticketRows(page)).toHaveCount(1);
  await expect(ticketRows(page).first()).toHaveAccessibleName(/^RA-10482,/);
  await needsReply.click();
  await expect(ticketRows(page)).toHaveCount(4);

  const search = page.getByRole('searchbox', { name: 'Search tickets' });
  await search.fill('RA-10479');
  await expect(ticketRows(page)).toHaveCount(1);
  await expect(ticketRows(page).first()).toHaveAccessibleName(/^RA-10479,/);
  await search.fill('');
  await expect(ticketRows(page)).toHaveCount(4);

  const row = page.getByRole('row', { name: /^RA-10482,/ });
  await row.click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText('Awaiting ESCO');

  await drawer
    .getByRole('textbox', { name: 'Reply to Con Edison' })
    .fill('The corrected meter read is attached.');
  await drawer.getByRole('button', { name: 'Send' }).click();
  await expect(drawer).toContainText('In progress');

  // The toast is announced and drawn above the open drawer and its backdrop.
  const toast = page.getByText(/Reply sent in the portal/);
  await expect(toast).toBeVisible();
  const hidden = await toast.evaluate(
    (el) => el.closest('[aria-hidden="true"]') !== null,
  );
  expect(hidden).toBe(false);
  const onTop = await toast.evaluate((el) => {
    const region = el.parentElement as HTMLElement;
    region.style.pointerEvents = el.style.pointerEvents = 'auto';
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + 8, r.top + r.height / 2);
    region.style.pointerEvents = el.style.pointerEvents = '';
    return el.contains(hit);
  });
  expect(onTop).toBe(true);

  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(page.getByRole('row', { name: /^RA-10482,/ })).toBeFocused();
  await expect(
    page.getByRole('row', { name: /^RA-10482,/ }),
  ).toHaveAccessibleName(/In progress$/);
});

test('ESCO: the Escalated card filters to RA-10482 and toggles back', async ({
  page,
}) => {
  await page.goto('/');
  const escalated = page.getByRole('button', { name: /^\d+ Escalated$/ });
  await expect(escalated).toContainText('1');

  await escalated.click();
  await expect(escalated).toHaveAttribute('aria-pressed', 'true');
  await expect(ticketRows(page)).toHaveCount(1);
  await expect(ticketRows(page).first()).toHaveAccessibleName(/^RA-10482,/);

  await escalated.click();
  await expect(escalated).toHaveAttribute('aria-pressed', 'false');
  await expect(ticketRows(page)).toHaveCount(4);
});

test('ESCO: a new Urgent ticket counts under Needs my reply', async ({
  page,
}) => {
  await page.goto('/esco/new');
  await page
    .getByRole('combobox', { name: 'Category' })
    .selectOption('Billing dispute');
  await page.getByRole('radio', { name: 'Urgent' }).check();
  await page
    .getByRole('textbox', { name: 'Subject', exact: true })
    .fill('Bill shows the wrong supply rate');
  await page
    .getByRole('textbox', { name: 'Description' })
    .fill('The March bill uses last year’s rate for this account.');
  await page.getByRole('button', { name: 'Submit ticket' }).click();

  const drawer = page.getByRole('dialog');
  await drawer.getByRole('button', { name: 'Close' }).click();
  await expect(drawer).toHaveCount(0);

  const needsReply = page.getByRole('button', { name: /^\d+ Needs my reply$/ });
  await expect(needsReply).toContainText('2');

  // The side nav badge agrees, and its route lists the same two tickets.
  const navLink = page.getByRole('link', { name: /Needs my reply/ });
  await expect(navLink).toContainText('2');
  await navLink.click();
  await expect(page).toHaveURL(/\/esco\/needs-reply$/);
  await expect(ticketRows(page)).toHaveCount(2);
  const added = page.getByRole('row', { name: /^RA-10489,.*, New$/ });
  await expect(added).toBeVisible();
  await expect(added.getByText('Action required')).toHaveCount(0);
  await expect(
    page.getByRole('row', { name: /^RA-10482,/ }).getByText('Action required'),
  ).toBeVisible();
});

test('ESCO: a control focused during the drawer slide-out keeps focus', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('row', { name: /^RA-10482,/ }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  const search = page.getByRole('searchbox', { name: 'Search tickets' });
  // Escape starts the 200ms slide-out; the search box takes focus inside it,
  // in the same task so no actionability wait can outlast the slide.
  await page.evaluate(() => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    document.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
  });
  await expect(drawer).toBeHidden();
  await page.waitForTimeout(300);
  await expect(search).toBeFocused();
  await page.keyboard.type('RA-10479');
  await expect(search).toHaveValue('RA-10479');
});
