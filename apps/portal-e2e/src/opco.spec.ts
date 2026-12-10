import { expect, test } from '@playwright/test';

const ticketRows = (page: import('@playwright/test').Page) =>
  page.getByRole('row', { name: /^RA-\d+,/ });

test('the O&R operating company reduces the rows and the counts', async ({
  page,
}) => {
  await page.goto('/');
  const open = page.getByRole('button', { name: /^\d+ Open tickets$/ });
  await expect(open).toContainText('3');
  await expect(ticketRows(page)).toHaveCount(4);

  await page
    .getByRole('combobox', { name: 'Operating company' })
    .selectOption('O&R');

  await expect(ticketRows(page)).toHaveCount(1);
  await expect(ticketRows(page).first()).toHaveAccessibleName(/^RA-10479,/);
  await expect(open).toContainText('1');
});
