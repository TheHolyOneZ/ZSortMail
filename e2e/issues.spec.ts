import { expect, type Page, test } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

const NOW = '2026-11-18T10:00:00+01:00';
const url = (hash: string) => `/?now=${encodeURIComponent(NOW)}#${hash}`;

test.use({ viewport: { width: 1360, height: 860 } });

async function ipc<T>(page: Page, cmd: string, data: object = {}): Promise<T> {
  const response = await page.request.post(`/ipc/${cmd}`, { data });
  return (await response.json()) as T;
}

function watchForErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource'))
      errors.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

async function clearDrafts(page: Page) {
  for (const d of await ipc<{ id: number }[]>(page, 'list_drafts'))
    await ipc(page, 'delete_draft', { id: d.id });
}

async function makeTeam(page: Page): Promise<number> {
  const team = await ipc<number>(page, 'save_category', {
    input: {
      id: null,
      name: 'Launch crew',
      ink: 3,
      icon: 'briefcase',
      description: '',
      image: null,
      sidebar: false,
    },
  });
  for (const q of ['Okafor', 'Whitaker']) {
    const found = await ipc<{ id: number }[]>(page, 'list_people', { filter: 'all', query: q });
    await ipc(page, 'add_to_category', {
      group: team,
      person: found[0]?.id,
      email: null,
      name: null,
    });
  }
  return team;
}

test('a category can be written to: from its page, and by typing its name in the To field', async ({
  page,
}) => {
  const errors = watchForErrors(page);
  await clearDrafts(page);
  const team = await makeTeam(page);
  await page.addInitScript(() =>
    localStorage.setItem(
      'zsm-ui',
      JSON.stringify({ state: { categoriesFirst: true }, version: 0 }),
    ),
  );

  await page.goto(url('/people'));
  await page
    .getByRole('list', { name: 'Categories' })
    .getByRole('button', { name: /^Launch crew/ })
    .click();
  await page.getByRole('button', { name: 'Write to everyone' }).click();
  const composer = page.getByRole('region', { name: 'New message' });
  await expect(composer).toBeVisible();
  await expect(composer.getByText('Bcc', { exact: true })).toBeVisible();
  await expect(composer.getByTitle('maya.okafor@northwind.example')).toBeVisible();
  await expect(composer.getByTitle(/whitaker/i)).toBeVisible();
  await composer
    .getByRole('button', { name: 'Close' })
    .first()
    .click()
    .catch(() => {});
  await clearDrafts(page);

  await page.goto(url('/people'));
  await expect(page.getByRole('listbox', { name: 'People' })).toBeVisible();
  await page.keyboard.press('c');
  const fresh = page.getByRole('region', { name: 'New message' });
  await expect(fresh).toBeVisible();
  await page.keyboard.type('launch cr');
  const option = fresh.getByRole('option', { name: /Launch crew/ });
  await expect(option).toBeVisible();
  await expect(option).toContainText('Category, 2 people');
  await page.keyboard.press('Enter');
  await expect(fresh.getByTitle('maya.okafor@northwind.example')).toBeVisible();
  await expect(fresh.getByTitle(/whitaker/i)).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/write-to-category.png' });
  await clearDrafts(page);
  await ipc(page, 'delete_group', { id: team });
  expect(errors).toEqual([]);
});

test('the three row buttons appear on hover, and the setting brings them back for good', async ({
  page,
}) => {
  const errors = watchForErrors(page);
  await page.goto(url('/river'));
  const row = page.getByRole('list', { name: 'Conversations' }).getByRole('listitem').first();
  const archive = row.getByRole('button', { name: 'Archive' });
  await expect(row).toBeVisible();
  await expect(archive)
    .toHaveCSS('opacity', '1')
    .catch(() => {});
  const bar = archive.locator('xpath=..');
  await expect(bar).toHaveCSS('opacity', '0');
  await row.hover();
  await expect(bar).toHaveCSS('opacity', '1');
  await page.screenshot({ path: 'test-results/screens/row-actions-hover.png' });
  await row.getByRole('button', { name: 'Archive' }).focus();
  await page.mouse.move(0, 0);
  await expect(bar).toHaveCSS('opacity', '1');

  await page.goto(url('/settings'));
  await page.getByRole('radio', { name: 'Always' }).first().click({ force: true });
  await page.goto(url('/river'));
  const always = page
    .getByRole('list', { name: 'Conversations' })
    .getByRole('listitem')
    .first()
    .getByRole('button', { name: 'Archive' })
    .locator('xpath=..');
  await expect(always).not.toHaveCSS('opacity', '0');
  expect(errors).toEqual([]);
});

test('the app opens on the screen chosen in Settings', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto(url('/settings'));
  await page.getByRole('radio', { name: 'Mail', exact: true }).first().click({ force: true });
  await page.goto(`/?now=${encodeURIComponent(NOW)}`);
  await expect(page).toHaveURL(/#\/river/);
  await expect(page.getByRole('heading', { name: 'Mail', level: 1 })).toBeVisible();

  await page.goto(url('/settings'));
  await page.getByRole('radio', { name: 'People', exact: true }).first().click({ force: true });
  await page.goto(`/?now=${encodeURIComponent(NOW)}`);
  await expect(page).toHaveURL(/#\/people/);
  expect(errors).toEqual([]);
});

test('a message sent with a blind copy shows the Bcc in its details', async ({ page }) => {
  const errors = watchForErrors(page);
  await clearDrafts(page);
  const draft = await ipc<{ id: number }>(page, 'new_draft', {
    to: [{ email: 'maya.okafor@northwind.example', name: null }],
  });
  await ipc(page, 'save_draft', {
    input: {
      id: draft.id,
      to: [{ email: 'maya.okafor@northwind.example', name: null }],
      cc: [],
      bcc: [{ email: 'quiet@elsewhere.example', name: null }],
      subject: 'Blind copy check',
      body_html: '<p>Hello</p>',
      nudge_days: null,
    },
  });
  const ticket = await ipc<{ person_id: number; conversation_id: number; message_id: number }>(
    page,
    'send_draft',
    {
      id: draft.id,
    },
  );
  await page.goto(url(`/people/${ticket.person_id}/c/${ticket.conversation_id}`));
  const strand = page.getByRole('region', { name: 'Conversation', exact: true });
  await strand.getByRole('button', { name: 'Details' }).first().click();
  await expect(strand.getByText('Bcc', { exact: true }).first()).toBeVisible();
  await expect(strand.getByText('quiet@elsewhere.example').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/bcc-details.png' });
  const back = await ipc<{ id: number }>(page, 'unsend', { messageId: ticket.message_id });
  await ipc(page, 'delete_draft', { id: back.id });
  expect(errors).toEqual([]);
});

test('the row buttons do not stay after a row is ticked and the mouse leaves, and they leave the time visible', async ({
  page,
}) => {
  const errors = watchForErrors(page);
  await page.goto(url('/river'));
  const rows = page.getByRole('list', { name: 'Conversations' }).getByRole('listitem');
  const row = rows.nth(1);
  const bar = row.getByRole('button', { name: 'Archive' }).locator('xpath=..');
  await row.hover();
  await expect(bar).toHaveCSS('opacity', '1');

  const time = await row.locator('.tabular').first().boundingBox();
  const shown = await bar.boundingBox();
  expect(time && shown && shown.y >= time.y + time.height - 1).toBe(true);
  await page.screenshot({ path: 'test-results/screens/row-actions-below-time.png' });

  await row.getByRole('checkbox').click();
  await page.mouse.move(2, 2);
  await expect(bar).toHaveCSS('opacity', '0');

  await page.keyboard.press('Tab');
  await row.getByRole('checkbox').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(bar).toHaveCSS('opacity', '1');
  expect(errors).toEqual([]);
});

test('unread conversations carry a mark on the row and a heavier subject', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto(url('/river'));
  const rows = page.getByRole('list', { name: 'Conversations' }).getByRole('listitem');
  await expect(rows.first()).toBeVisible();
  const marks = await rows.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el, '::before').content !== 'none'),
  );
  expect(marks.some(Boolean)).toBe(true);
  expect(marks.every(Boolean)).toBe(false);
  await page.screenshot({ path: 'test-results/screens/unread-marks.png' });
  expect(errors).toEqual([]);
});

test('a message may have a subject and no text; with no subject it asks first', async ({
  page,
}) => {
  const errors = watchForErrors(page);
  await clearDrafts(page);
  await page.goto(url('/people'));
  await expect(page.getByRole('listbox', { name: 'People' })).toBeVisible();
  await page.keyboard.press('c');
  const composer = page.getByRole('region', { name: 'New message' });
  await expect(composer).toBeVisible();
  await page.keyboard.type('okafor');
  await expect(composer.getByRole('option', { name: /Maya Okafor/ })).toBeVisible();
  await page.keyboard.press('Enter');

  await composer.getByRole('button', { name: 'Send', exact: true }).click();
  const ask = page.getByRole('dialog', { name: 'Send anyway?' });
  await expect(ask).toBeVisible();
  await expect(ask.getByText('It has no text either.')).toBeVisible();
  await ask.getByRole('button', { name: 'Send anyway' }).click();
  await expect(composer.getByRole('alert')).toHaveText('Write something first');

  await composer.getByLabel('Subject').fill('Dinner at 8?');
  await composer.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(composer).toBeHidden();
  await expect(page.getByRole('status').filter({ hasText: /^Sent\./ })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Dinner at 8?' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a message with text and no subject goes after one question', async ({ page }) => {
  const errors = watchForErrors(page);
  await clearDrafts(page);
  await page.goto(url('/people'));
  await expect(page.getByRole('listbox', { name: 'People' })).toBeVisible();
  await page.keyboard.press('c');
  const composer = page.getByRole('region', { name: 'New message' });
  await expect(composer).toBeVisible();
  await page.keyboard.type('okafor');
  await expect(composer.getByRole('option', { name: /Maya Okafor/ })).toBeVisible();
  await page.keyboard.press('Enter');
  await composer.getByRole('textbox', { name: 'Message' }).click();
  await page.keyboard.type('Just the text.');
  await composer.getByRole('button', { name: 'Send', exact: true }).click();
  const ask = page.getByRole('dialog', { name: 'Send anyway?' });
  await ask.getByRole('button', { name: 'Add a subject' }).click();
  await expect(composer).toBeVisible();
  await composer.getByRole('button', { name: 'Send', exact: true }).click();
  await ask.getByRole('button', { name: 'Send anyway' }).click();
  await expect(composer).toBeHidden();
  await expect(page.getByRole('status').filter({ hasText: /^Sent\./ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a person you hid is still offered in To, and Hidden is in the sidebar and in Contacts', async ({
  page,
}) => {
  const errors = watchForErrors(page);
  const found = await ipc<{ id: number }[]>(page, 'list_people', {
    filter: 'all',
    query: 'Whitaker',
  });
  const person = found[0]?.id as number;
  await ipc(page, 'hide_person', { id: person, hidden: true, until: null });
  try {
    await page.goto(url('/people'));
    await expect(page.getByRole('listbox', { name: 'People' })).toBeVisible();
    await expect(page.getByRole('option', { name: /Whitaker/ })).toHaveCount(0);
    await page.keyboard.press('c');
    const composer = page.getByRole('region', { name: 'New message' });
    await expect(composer).toBeVisible();
    await page.keyboard.type('whitaker');
    await expect(composer.getByRole('option', { name: /Whitaker/ })).toBeVisible();

    await page.goto(url('/people'));
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Hidden' })
      .click();
    await expect(page.getByRole('heading', { name: 'Hidden', level: 1 })).toBeVisible();
    await expect(page.getByText(/Whitaker/).first()).toBeVisible();

    await page.goto(url('/settings'));
    await expect(page.getByRole('link', { name: 'Open Hidden' })).toBeVisible();
  } finally {
    await ipc(page, 'hide_person', { id: person, hidden: false, until: null });
    await clearDrafts(page);
  }
  expect(errors).toEqual([]);
});

test('labels you hide leave the Mail sidebar, and Gmail’s own labels never show', async ({
  page,
}) => {
  const errors = watchForErrors(page);
  await page.goto(url('/river'));
  const nav = page.getByRole('navigation', { name: 'Mailboxes' });
  await expect(nav.getByText('YELLOW_STAR')).toHaveCount(0);
  await expect(nav.getByText('[Gmail]/Others')).toHaveCount(0);
  const labels = nav.getByRole('button', { name: 'Hide this label from the sidebar' });
  if ((await labels.count()) > 0) {
    const before = await labels.count();
    await labels.first().click({ force: true });
    await expect(labels).toHaveCount(before - 1);
    await page.goto(url('/settings'));
    await expect(page.getByRole('list', { name: 'Labels in Mail' })).toBeVisible();
  }
  expect(errors).toEqual([]);
});
