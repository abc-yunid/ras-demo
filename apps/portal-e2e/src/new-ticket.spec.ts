import { expect, test } from '@playwright/test';

test('ESCO: new ticket shows validation errors, then a valid submit opens the drawer', async ({
  page,
}) => {
  await page.goto('/esco/new');
  await expect(
    page.getByRole('heading', { level: 1, name: 'New ticket' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Submit ticket' }).click();

  // The account number is optional, so an empty submit shows three errors.
  await expect(page.getByText('Choose a category.')).toBeVisible();
  await expect(
    page.getByText('Add a subject of at least 5 characters.'),
  ).toBeVisible();
  await expect(
    page.getByText('Describe the issue in a sentence or two.'),
  ).toBeVisible();
  await expect(
    page.getByText('Enter an 11-digit or 15-digit account number.'),
  ).toHaveCount(0);
  await expect(
    page.getByRole('combobox', { name: 'Category' }),
  ).toHaveAttribute('aria-invalid', 'true');

  await page
    .getByRole('combobox', { name: 'Category' })
    .selectOption('Billing dispute');
  await page
    .getByRole('textbox', { name: 'Subject', exact: true })
    .fill('Bill shows the wrong supply rate');
  await page
    .getByRole('textbox', { name: 'Description' })
    .fill('The March bill uses last year’s rate for this account.');
  await page.getByRole('button', { name: 'Submit ticket' }).click();

  const drawer = page.getByRole('dialog', {
    name: 'Bill shows the wrong supply rate',
  });
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText('RA-10489');
});
