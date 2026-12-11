import { expect, Page, test } from '@playwright/test';

const ticketRows = (page: Page) => page.getByRole('row', { name: /^RA-\d+,/ });
const escalatedTile = (page: Page) =>
  page.getByRole('button', { name: /^\d+ Escalated$/ });

async function companyView(page: Page) {
  await page.goto('/');
  await page
    .getByRole('group', { name: 'View as' })
    .getByRole('button', { name: 'Company view' })
    .click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Work queue' }),
  ).toBeVisible();
}

test('ESCO: request escalation on a past-target ticket', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('row', { name: /^RA-10482,/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByRole('textbox', { name: 'Reason for escalation' })
    .fill('Customer rebill deadline is Friday');
  await dialog.getByRole('button', { name: 'Escalate' }).click();

  await expect(
    page.getByText(
      'RA-10482 escalation requested. Con Edison notified in the portal and by email.',
    ),
  ).toBeVisible();
  await expect(dialog.getByText(/^\s*Escalation requested ·/)).toBeVisible();
  await expect(
    dialog.getByRole('textbox', { name: 'Reason for escalation' }),
  ).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(
    page.getByRole('row', { name: /^RA-10482,/ }).getByText('▲ Escalated'),
  ).toBeVisible();
});

test('Company: filter escalated, acknowledge and de-escalate', async ({
  page,
}) => {
  await companyView(page);
  await expect(escalatedTile(page)).toContainText('6');

  await page
    .getByRole('group', { name: 'Filter' })
    .getByRole('button', { name: 'Escalated' })
    .click();
  await expect(ticketRows(page)).toHaveCount(6);

  await page.getByRole('row', { name: /^RA-10482,/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Acknowledge' }).click();
  await expect(dialog.getByText('▲ Escalated · acknowledged')).toBeVisible();

  await dialog
    .getByRole('textbox', { name: 'Reason for de-escalation' })
    .fill('fix scheduled for Friday');
  await dialog.getByRole('button', { name: 'De-escalate' }).click();
  await expect(page.getByText('RA-10482 de-escalated')).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(escalatedTile(page)).toContainText('5');
});

test('Company: raising a priority past target auto-escalates', async ({
  page,
}) => {
  await companyView(page);
  await page
    .getByRole('combobox', { name: 'Priority for RA-10479' })
    .selectOption('Urgent');
  await expect(page.getByText(/RA-10479 .*auto-escalated/)).toBeVisible();
  await expect(escalatedTile(page)).toContainText('7');
});
