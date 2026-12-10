import { expect, test } from '@playwright/test';

const ticketRows = (page: import('@playwright/test').Page) =>
  page.getByRole('row', { name: /^RA-\d+,/ });

test('Company: flag, assign, bucket filter and the Aging view sort', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('group', { name: 'View as' })
    .getByRole('button', { name: 'Company view' })
    .click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Work queue' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Flag RA-10461' }).click();
  await expect(
    page.getByText('RA-10461 flagged for prioritization'),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Remove flag from RA-10461' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page
    .getByRole('combobox', { name: 'Assignee for RA-10485' })
    .selectOption({ label: 'EDI Support' });
  await expect(
    page.getByRole('row', { name: /^RA-10485,/ }),
  ).toHaveAccessibleName(/In progress$/);

  const oldest = page.getByRole('button', { name: /15\+ days/ });
  await oldest.click();
  await expect(oldest).toHaveAttribute('aria-pressed', 'true');
  await expect(ticketRows(page)).toHaveCount(3);
  await oldest.click();
  await expect(ticketRows(page)).toHaveCount(12);

  await page
    .getByRole('navigation', { name: 'Ticketing' })
    .getByRole('link', { name: /Aging view/ })
    .click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Aging view' }),
  ).toBeVisible();
  await expect(
    page.getByRole('columnheader', { name: /^Age/ }),
  ).toHaveAttribute('aria-sort', 'descending');
  await expect(ticketRows(page).first()).toHaveAccessibleName(/^RA-10452,/);
});
