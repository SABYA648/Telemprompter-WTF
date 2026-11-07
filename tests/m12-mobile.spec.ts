import { expect, test, type Locator, type Page } from '@playwright/test';

// M12: one current tab on every route with a tab bar, and at most one accent (primary) action
// per screen. Practice and the live camera are full-bleed with no tab bar (M12 P3).
const ROUTES = [
  ['#/', 'Home'],
  ['#/inbox', 'Home'],
  ['#/challenge', 'Home'],
  ['#/scripts', 'Scripts'],
  ['#/scripts/quick', 'Scripts'],
  ['#/batch', 'Scripts'],
  ['#/receive/S1.not-a-real-code', 'Scripts'],
  // Before camera access, Record is a permission screen, which keeps the tab bar.
  ['#/record/quick', 'Record'],
  ['#/takes', 'Takes'],
  ['#/takes/missing', 'Takes'],
  ['#/settings', 'Settings'],
  ['#/settings/camera', 'Settings'],
  ['#/settings/habit', 'Settings'],
] as const;

/** Visible controls filled with the accent, outside the tab bar's record button. */
const accentActions = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('a, button, summary, [role="button"]')]
      .filter((el) => !el.closest('.studio-tabs'))
      .filter((el) => el.checkVisibility({ visibilityProperty: true }))
      .filter((el) => getComputedStyle(el).backgroundColor === 'rgb(240, 71, 42)')
      .map((el) => (el.getAttribute('aria-label') || el.textContent || '').trim()),
  );

/** Text a sighted user sees: everything except visually hidden spans. */
const visibleText = (locator: Locator) =>
  locator.evaluate((el) => {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.studio-visually-hidden').forEach((node) => node.remove());
    return (copy.textContent ?? '').trim();
  });

const currentItems = (page: Page) =>
  page.getByRole('navigation', { name: 'Studio navigation' }).locator('[aria-current]');

test('every route marks exactly one tab and shows at most one accent action', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [hash, tab] of ROUTES) {
    await page.goto(`/studio${hash}`);
    await expect(page.locator('h1').first()).toBeVisible();
    // Today's prompt and other Home content load after the first paint.
    await page.waitForTimeout(300);
    await expect(currentItems(page), hash).toHaveCount(1);
    await expect(currentItems(page), hash).toHaveText(tab);
    await expect(page.locator('.studio-tabs .is-active'), hash).toHaveCount(1);
    const accents = await accentActions(page);
    expect(accents.length, `${hash}: ${accents.join(', ')}`).toBeLessThanOrEqual(1);
  }
  await page.goto('/studio#/practice/quick');
  await expect(page.getByRole('button', { name: 'Start practice' })).toBeVisible();
  await expect(page.locator('.studio-tabs')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Close practice' })).toHaveAttribute(
    'href',
    '#/scripts/quick',
  );
  // Practice speaks the camera's language: play is the one accent, every control is an icon,
  // and the camera preview is an icon switch, not a native checkbox.
  expect(await accentActions(page)).toEqual(['Start practice']);
  // Play is a bare glyph; every other slot carries an 11px word; Done waits for a run. The
  // speed pill shows its number where the others show a glyph.
  const play = page.getByRole('button', { name: 'Start practice' });
  await expect(play.locator('svg')).toHaveCount(1);
  expect(((await play.textContent()) ?? '').trim()).toBe('');
  for (const [name, word] of [
    ['Close practice', 'Close'],
    ['Camera preview', 'Camera'],
    ['Restart', 'Restart'],
    ['Speed 140 WPM', 'Speed'],
  ] as const) {
    const button = page.locator('.studio-practice-row').getByLabel(name, { exact: true });
    await expect(button.locator('svg')).toHaveCount(word === 'Speed' ? 0 : 1);
    const label = button.locator('.studio-captioned__label');
    await expect(label).toHaveText(word);
    expect(await label.evaluate((el) => getComputedStyle(el).fontSize)).toBe('11px');
    const box = (await button.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await expect(page.getByRole('button', { name: 'Finish practice' })).toHaveCount(0);
  // The camera's five slots, filled: Close, Camera, play, Restart, then the speed pill.
  const row = (await page.locator('.studio-practice-row').boundingBox())!;
  const slots = await page
    .locator('.studio-practice-row > *')
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().x));
  expect(slots).toHaveLength(5);
  expect([...slots].sort((a, b) => a - b)).toEqual(slots);
  const pill = page.getByRole('button', { name: 'Speed 140 WPM' });
  const pillBox = (await pill.boundingBox())!;
  expect(pillBox.x + pillBox.width).toBeGreaterThan(row.x + row.width * 0.8);
  await expect(pill.locator('.studio-practice-speed__pill')).toHaveText('140 WPM');
  // No floating stepper row: the pill opens it.
  await expect(page.getByRole('group', { name: 'Speed' })).toHaveCount(0);
  await pill.click();
  await expect(pill).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('group', { name: 'Speed' })).toBeVisible();
  await play.click();
  await expect(page.getByRole('group', { name: 'Speed' })).toHaveCount(0);
  const done = page.getByRole('button', { name: 'Finish practice' });
  await expect(done).toBeVisible();
  // Done takes the speed pill's slot once a run has started.
  await expect(pill).toHaveCount(0);
  expect(Math.abs((await done.boundingBox())!.x - pillBox.x)).toBeLessThan(16);
  await expect(done.locator('.studio-captioned__label')).toHaveText('Done');
  await done.click();
  await expect(done).toHaveCount(0);
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.getByRole('switch', { name: 'Camera preview' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
  await expect(page.locator('.studio-practice input[type="checkbox"]')).toHaveCount(0);
  const heading = page.getByRole('heading', { name: /^Practice:/ });
  // The header shows the script title alone; "Practice:" is for screen readers.
  expect(await visibleText(heading)).not.toMatch(/Practice/);
  await expect(heading.locator('.studio-visually-hidden')).toHaveText('Practice:');
  const title = (await heading.boundingBox())!;
  const prompter = (await page.getByTestId('practice-prompter').boundingBox())!;
  expect(title.y + title.height).toBeLessThanOrEqual(prompter.y);
  // Speed is the camera tray's control: a gauge glyph and a number, WPM for screen readers.
  await page.getByRole('button', { name: /^Speed \d+ WPM$/ }).click();
  const speed = page.getByRole('group', { name: 'Speed' });
  await expect(speed.locator('.studio-stepper__value svg')).toHaveCount(1);
  await expect(speed.locator('.studio-stepper__value')).toHaveText(/^\d+ WPM$/);
  expect(await visibleText(speed.locator('.studio-stepper__value'))).toMatch(/^\d+$/);
});

test('active tab labels meet 4.5:1 contrast on the tab bar', async ({ page }) => {
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  for (const hash of ['#/', '#/scripts', '#/record/quick', '#/takes', '#/settings']) {
    await page.goto(`/studio${hash}`);
    const active = page.locator('.studio-tabs .is-active');
    await expect(active).toHaveCount(1);
    const [fg, bg] = await active.evaluate((el) => {
      const color = (value: string) => value.match(/\d+/g)!.slice(0, 3).map(Number);
      let node: Element | null = el;
      let background = 'rgba(0, 0, 0, 0)';
      while (node && background === 'rgba(0, 0, 0, 0)') {
        background = getComputedStyle(node).backgroundColor;
        node = node.parentElement;
      }
      return [color(getComputedStyle(el).color), color(background)];
    });
    const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
    expect((hi! + 0.05) / (lo! + 0.05), hash).toBeGreaterThanOrEqual(4.5);
  }
});

test('a returning Home is streak, Today and Up next: no badge card, no survey, one Share', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/studio#/scripts/quick');
  await page.getByLabel('Title', { exact: true }).fill('Back again');
  await expect(page.getByText('Saved')).toBeVisible();
  await page.evaluate(async () => {
    const request = indexedDB.open('teleprompter-wtf');
    const db = await new Promise<IDBDatabase>((resolve) => {
      request.onsuccess = () => resolve(request.result);
    });
    const tx = db.transaction(['kv', 'takes'], 'readwrite');
    tx.objectStore('kv').put(['first_take'], 'badges');
    tx.objectStore('kv').put(['first_take'], 'badges.unseen');
    tx.objectStore('kv').put({ activeDates: [new Date().toLocaleDateString('sv')] }, 'streak');
    for (const n of [1, 2, 3])
      tx.objectStore('takes').put({
        id: `seed-m12-${n}`,
        scriptId: 'quick',
        kept: true,
        durationMs: 30000,
        wordsRead: 70,
        createdAt: Date.now(),
        exportedAt: null,
      });
    await new Promise<void>((resolve) => {
      tx.oncomplete = () => resolve();
    });
    db.close();
  });
  await page.goto('/studio#/');
  const today = page.getByRole('region', { name: "Today's prompt" });
  await expect(today).toBeVisible();
  await page.waitForTimeout(300);
  // The badge is a toast after Keep, and the survey follows a kept take: neither lives on Home.
  await expect(page.getByRole('status', { name: 'Badge unlocked' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Rate recording' })).toHaveCount(0);
  // Home's one accent is the nav's raised button; Today's "Record this" is neutral.
  expect(await accentActions(page)).toEqual([]);
  await expect(today.getByRole('button', { name: 'Record this' })).toHaveCSS(
    'background-color',
    'rgb(244, 241, 234)',
  );
  // Above the fold, in order: streak chip, Today's prompt, Up next.
  const top = async (selector: string) => (await page.locator(selector).boundingBox())!.y;
  const streak = await top('.studio-streak');
  const prompt = await top('.studio-today');
  const next = await top('.studio-up-next');
  expect(streak).toBeLessThan(prompt);
  expect(prompt).toBeLessThan(next);
  expect(next).toBeLessThan(780);
  // Up next rows record with a ghost camera, not a second accent.
  await expect(page.locator('.studio-up-next .studio-round-action').first()).toHaveCSS(
    'background-color',
    'rgb(32, 32, 36)',
  );
  // Progress is one line and at most one Share, not a grid of zeros or three share buttons.
  const progress = page.getByRole('region', { name: 'Your progress' });
  const line = progress.locator('.studio-progress__line');
  await expect(line).toContainText('3 takes');
  await expect(line).toContainText('1 badge');
  await expect(line).not.toContainText('0 min');
  expect((await line.boundingBox())!.height).toBeLessThan(32);
  await expect(progress.getByRole('button', { name: /Share/ })).toHaveCount(1);
  await expect(page.getByRole('button', { name: /Share/ })).toHaveCount(1);
});

for (const width of [360, 390]) {
  test(`Home has exactly one accent action, the nav Record, which records today's prompt at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 360 ? 740 : 844 });
    await page.goto('/studio#/scripts/quick');
    await page.getByLabel('Title', { exact: true }).fill('Back again');
    await expect(page.getByText('Saved')).toBeVisible();
    await page.goto('/studio#/');
    const today = page.getByRole('region', { name: "Today's prompt" });
    await expect(today).toBeVisible();
    await page.waitForTimeout(300);
    const everyAccent = await page.evaluate(() =>
      [...document.querySelectorAll('a, button, summary, [role="button"]')]
        .filter((el) => el.checkVisibility({ visibilityProperty: true }))
        .filter((el) => getComputedStyle(el).backgroundColor === 'rgb(240, 71, 42)')
        .map((el) => (el.getAttribute('aria-label') || el.textContent || '').trim()),
    );
    expect(everyAccent).toEqual(["Record today's prompt"]);
    const record = page
      .getByRole('navigation', { name: 'Studio navigation' })
      .getByRole('link', { name: "Record today's prompt" });
    const tag = record.locator('.studio-record-link__tag');
    await expect(tag).toHaveText('Record');
    await expect(tag).toBeVisible();
    expect(await tag.evaluate((el) => getComputedStyle(el).fontSize)).toBe('11px');
    // No underlined web links on Home: All scripts is a chevron in the Up next header.
    const links = await page.evaluate(() =>
      [...document.querySelectorAll('.studio-home a')]
        .filter((el) => el.checkVisibility())
        .filter((el) => getComputedStyle(el).textDecorationLine.includes('underline'))
        .map((el) => el.textContent?.trim()),
    );
    expect(links).toEqual([]);
    const all = page.getByRole('link', { name: 'All scripts' });
    await expect(all).toHaveAttribute('href', '#/scripts');
    const head = (await page.locator('.studio-up-next .studio-section-head').boundingBox())!;
    const allBox = (await all.boundingBox())!;
    expect(allBox.y).toBeGreaterThanOrEqual(head.y - 1);
    expect(allBox.y + allBox.height).toBeLessThanOrEqual(head.y + head.height + 1);
    expect(allBox.height).toBeGreaterThanOrEqual(44);
    // Idea and Practice split the row.
    const tiles = page.getByRole('navigation', { name: 'Create tools' }).getByRole('link');
    await expect(tiles).toHaveCount(2);
    const [idea, practice] = [
      (await tiles.nth(0).boundingBox())!,
      (await tiles.nth(1).boundingBox())!,
    ];
    expect(idea.width).toBeGreaterThan(width / 2 - 32);
    expect(practice.x + practice.width).toBeGreaterThan(width - 24);
    // The challenge is a row in the streak chip's dropdown.
    await expect(page.getByRole('link', { name: 'See the challenge' })).toBeHidden();
    await page.locator('.studio-streak summary').click();
    await expect(
      page.getByRole('group', { name: 'Recording streak' }).getByRole('link', {
        name: 'See the challenge',
      }),
    ).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const title = (await today.locator('.studio-today__title').textContent())!.trim();
    await record.click();
    await expect(page).toHaveURL(/#\/record\/(?!quick)[^/]+$/);
    const id = page.url().split('#/record/')[1];
    await page.goto(`/studio#/scripts/${id}`);
    await expect(page.getByLabel('Title', { exact: true })).toHaveValue(title);
  });
}

test("Today's prompt reads naturally, never a fill-in token", async ({ page }) => {
  for (const day of [1, 2, 3, 4, 5, 6, 7]) {
    await page.clock.setFixedTime(new Date(2026, 10, day, 12));
    await page.goto('/studio#/scripts/quick');
    await page.getByLabel('Title', { exact: true }).fill(`Day ${day}`);
    await expect(page.getByText('Saved')).toBeVisible();
    await page.goto('/studio#/');
    const today = page.getByRole('region', { name: "Today's prompt" });
    await expect(today.locator('.studio-today__hook')).toBeVisible();
    await expect(today).not.toContainText('{');
    await today.getByRole('button', { name: 'Another hook' }).click();
    await expect(today).not.toContainText('{');
  }
});

test('first-run progress is one encouraging line, never a grid of zeros', async ({ page }) => {
  await page.goto('/studio');
  const progress = page.getByRole('region', { name: 'Your progress' });
  await expect(progress).toContainText('Your first take starts your progress.');
  await expect(progress.locator('dl, dd')).toHaveCount(0);
});

test('the permission screen leads with the camera frame and one Allow action', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/studio#/record/quick');
  const allow = page.getByRole('button', { name: 'Allow camera' });
  await expect(allow).toBeVisible();
  // The permission screen keeps the tab bar; only the live camera drops it.
  await expect(page.locator('.studio-tabs')).toHaveCount(1);
  await expect(page.getByText('Saved on your device. Nothing uploaded.')).toBeVisible();
  // The action sits in the bottom third, above the tab bar, and Not now is a quiet link.
  const box = (await allow.boundingBox())!;
  expect(box.y).toBeGreaterThan(780 * 0.6);
  await expect(page.getByRole('link', { name: 'Not now' })).not.toHaveClass(/studio-button/);
  expect(await accentActions(page)).toEqual(['Allow camera']);
});

for (const viewport of [
  { width: 360, height: 780 },
  { width: 390, height: 844 },
]) {
  test(`the editor's only accent action is the nav Record, clear of its row, at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/studio#/scripts/new');
    await page.getByLabel('Title', { exact: true }).fill('One record action');
    await page.getByLabel('Script', { exact: true }).fill('Only the nav records this.');
    await expect(page.getByText('Saved')).toBeVisible();
    const scriptId = page.url().split('#/scripts/')[1];
    const everyAccent = await page.evaluate(() =>
      [...document.querySelectorAll('a, button, summary, [role="button"]')]
        .filter((el) => el.checkVisibility({ visibilityProperty: true }))
        .filter((el) => getComputedStyle(el).backgroundColor === 'rgb(240, 71, 42)')
        .map((el) => (el.getAttribute('aria-label') || el.textContent || '').trim()),
    );
    expect(everyAccent).toEqual(['Record this script']);
    const record = page
      .getByRole('navigation', { name: 'Studio navigation' })
      .getByRole('link', { name: 'Record this script' });
    await expect(record).toHaveAttribute('href', `#/record/${scriptId}`);
    const actions = page.locator('.studio-editor__actions');
    await expect(actions.getByRole('link', { name: 'Record' })).toHaveCount(0);
    // Markup sits behind one Aa button, and only the duration chips set the target.
    const markup = page.getByRole('group', { name: 'Markup tools' });
    const row = (await markup.boundingBox())!;
    expect(row.x + row.width).toBeLessThanOrEqual(viewport.width);
    await expect(markup.getByRole('button', { name: 'Pause' })).toBeHidden();
    await markup.getByLabel('Format').click();
    for (const name of ['Add section', 'Pause', 'Emphasis', 'Highlight', 'Cue: breathe']) {
      const option = (await markup.getByRole('button', { name }).boundingBox())!;
      expect(option.x).toBeGreaterThanOrEqual(0);
      expect(option.x + option.width).toBeLessThanOrEqual(viewport.width);
    }
    await markup.getByRole('button', { name: 'Pause' }).click();
    await expect(page.getByLabel('Script', { exact: true })).toHaveValue(/\[pause\]/);
    await expect(page.getByLabel('Target seconds')).toHaveCount(0);
    const practiceLink = actions.getByRole('link', { name: 'Practice' });
    // Practice is a round ghost play glyph with an 11px word, not a wide button.
    await expect(practiceLink.locator('svg')).toHaveCount(1);
    const fab = (await record.boundingBox())!;
    const captioned = [
      [practiceLink, 'Practice'],
      [markup.getByLabel('Format'), 'Format'],
      [actions.getByRole('button', { name: 'Choose a hook' }), 'Hook'],
      [actions.getByLabel('More script actions'), 'More'],
    ] as const;
    for (const [control, word] of captioned) {
      const label = control.locator('.studio-captioned__label');
      await expect(label).toHaveText(word);
      expect(await label.evaluate((el) => getComputedStyle(el).fontSize)).toBe('11px');
    }
    const practice = (await practiceLink.boundingBox())!;
    const more = (await actions.getByLabel('More script actions').boundingBox())!;
    const format = (await markup.getByLabel('Format').boundingBox())!;
    const hook = (await actions.getByRole('button', { name: 'Choose a hook' }).boundingBox())!;
    for (const box of [practice, more, format, hook]) {
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeLessThanOrEqual(56);
      expect(box.y + box.height).toBeLessThanOrEqual(fab.y);
    }
    // Writing tools sit left of the raised record button, Practice and ... right of it, so none
    // shares its column.
    for (const box of [format, hook]) expect(box.x + box.width).toBeLessThan(fab.x);
    for (const box of [practice, more]) expect(box.x).toBeGreaterThan(fab.x + fab.width);
    expect(more.x + more.width).toBeLessThanOrEqual(viewport.width - 8);
    // The nav Record word uses the 11px label token.
    expect(
      await record
        .locator('.studio-record-link__tag')
        .evaluate((el) => getComputedStyle(el).fontSize),
    ).toBe('11px');
    await record.click();
    await expect(page).toHaveURL(new RegExp(`#\\/record\\/${scriptId}$`));
  });
}

test('Takes leads with a one-line Save to Photos tip; the storage chip lives in Settings', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/studio#/takes');
  await expect(page.locator('h1')).toHaveText('Takes');
  await page.evaluate(async () => {
    const request = indexedDB.open('teleprompter-wtf');
    const db = await new Promise<IDBDatabase>((resolve) => {
      request.onsuccess = () => resolve(request.result);
    });
    const tx = db.transaction('takes', 'readwrite');
    tx.objectStore('takes').put({
      id: 'seed-tip',
      scriptId: 'quick',
      kept: true,
      durationMs: 30000,
      wordsRead: 70,
      createdAt: Date.now(),
      exportedAt: null,
    });
    await new Promise<void>((resolve) => {
      tx.oncomplete = () => resolve();
    });
    db.close();
  });
  await page.reload();
  const chip = page.getByRole('img', { name: /used · about \d+ min left at 1080p/ });
  await expect(chip).toHaveCount(0);
  await expect(page.locator('meter')).toHaveCount(0);
  const tip = page.getByRole('note', { name: 'Save to Photos. Browser storage can clear.' });
  await expect(tip).toBeVisible();
  await expect(tip.locator('svg').first()).toBeVisible();
  const text = tip.locator('.studio-tip__text');
  // Short and whole: no dash, nothing cut off.
  await expect(text).toHaveText('Save to Photos');
  expect(await text.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  // One line, never wrapped: shorter than two lines of its own font size.
  const fontSize = await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect((await text.boundingBox())!.height).toBeLessThan(fontSize * 2.2);
  const close = tip.getByRole('button', { name: 'Dismiss tip' });
  const box = (await close.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await close.click();
  await expect(tip).toHaveCount(0);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Takes');
  await expect(page.getByRole('note')).toHaveCount(0);
  await page.goto('/studio#/settings');
  await expect(chip).toBeVisible();
  await expect(chip).toHaveText(/^\S+ \S?B · ~\d+ min$/);
});

for (const width of [360, 390]) {
  test(`the editor's durations are one row, its facts one quiet line, its badge a low toast at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/studio#/scripts/new');
    await page.getByLabel('Title', { exact: true }).fill('Durations');
    await page
      .getByLabel('Script', { exact: true })
      .fill('# Hook\nI film seven videos in two hours.\n# Body\nHere is the system.');
    await expect(page.getByText('Saved')).toBeVisible();
    // Five durations and the custom timer share one line that never wraps.
    const row = page.getByRole('group', { name: 'Target length' });
    const tops = await row
      .locator(':scope > *')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(tops).toHaveLength(6);
    expect(new Set(tops).size).toBe(1);
    const box = (await row.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    // Facts read as one muted line with no pill backgrounds.
    const stats = page.locator('.studio-stats-line');
    await expect(stats).toHaveText('11 words · 0:05 · Hook 0:03 · Body 0:02');
    expect(await stats.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      'rgba(0, 0, 0, 0)',
    );
    await expect(stats.locator('span')).toHaveCount(0);
    // While editing, the nav record button shows a tiny visible word.
    const record = page
      .getByRole('navigation', { name: 'Studio navigation' })
      .getByRole('link', { name: 'Record this script' });
    await expect(record.locator('.studio-record-link__tag')).toHaveText('Record');
    await expect(record.locator('.studio-record-link__tag')).toBeVisible();
    // A badge earned here is the plain low toast, where Undo shows: never in the header, and
    // no star disc that reads like a tappable favourite.
    await page.evaluate(() =>
      dispatchEvent(new CustomEvent('studio-badge-unlocked', { detail: 'first_take' })),
    );
    const toast = page.locator('.studio-toast-region .studio-toast');
    await expect(toast).toHaveText('First take badge unlocked');
    await expect(toast.locator('svg')).toHaveCount(0);
    await expect(page.locator('.studio-screen-heading')).not.toContainText('First take');
    const toastBox = (await toast.boundingBox())!;
    const actions = (await page.locator('.studio-editor__actions').boundingBox())!;
    expect(toastBox.y + toastBox.height).toBeLessThanOrEqual(actions.y);
    expect(toastBox.y).toBeGreaterThan(page.viewportSize()!.height / 2);
  });
}

test('library rows keep their details on one line with a short date', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/studio#/scripts/new');
  await page
    .getByLabel('Title', { exact: true })
    .fill('How I film a whole week of short videos in one Sunday afternoon');
  await page.getByLabel('Script', { exact: true }).fill('One two three four five.');
  await expect(page.getByText('Saved')).toBeVisible();
  await page.goto('/studio#/scripts');
  const meta = page.locator('.studio-script-card__meta').first();
  await expect(meta).toHaveText(/ · Today$/);
  const fontSize = await meta.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect((await meta.boundingBox())!.height).toBeLessThan(fontSize * 2.2);
  expect(await meta.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('the editor opens on the words: chevron, title as heading, and timing on the first screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/studio#/scripts/new');
  const title = page.getByLabel('Title', { exact: true });
  await title.fill('How I film a whole week of short videos in one Sunday afternoon');
  await expect(page.getByText('Saved')).toBeVisible();
  // No visible "Editor" heading or field labels; the back link is a chevron named Scripts.
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveCount(1);
  await expect(heading.getByLabel('Title', { exact: true })).toHaveCount(1);
  await expect(page.getByText('Editor', { exact: true })).toHaveCount(1);
  await expect(page.getByText('Editor', { exact: true })).toHaveClass(/studio-visually-hidden/);
  await expect(page.locator('label', { hasText: /^Title$|^Script$/ })).toHaveCount(0);
  const back = page.getByRole('link', { name: 'Scripts', exact: true }).first();
  await expect(back).toHaveAttribute('href', '#/scripts');
  expect(((await back.textContent()) ?? '').trim()).toBe('');
  const backBox = (await back.boundingBox())!;
  expect(backBox.width).toBeGreaterThanOrEqual(44);
  // Focused, the title shows every line; it shares its row with "Saved".
  expect(await title.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  // At rest it uses the h2 token and clamps to two lines.
  await title.blur();
  expect(await title.evaluate((el) => getComputedStyle(el).fontSize)).toBe('20px');
  const clamp = page.locator('.studio-editor__title-clamp');
  await expect(clamp).toBeVisible();
  expect(await clamp.evaluate((el) => getComputedStyle(el).webkitLineClamp)).toBe('2');
  const field = (await title.boundingBox())!;
  expect(field.height).toBeGreaterThan(40);
  expect(field.height).toBeLessThanOrEqual(2 * 22 + 16 + 1);
  expect((await clamp.boundingBox())!.height).toBeLessThanOrEqual(2 * 22 + 16 + 1);
  await title.focus();
  await expect(clamp).toBeHidden();
  expect((await title.boundingBox())!.height).toBeGreaterThan(2 * 22 + 16);
  await title.blur();
  const saved = (await page.getByText('Saved').boundingBox())!;
  expect(saved.y).toBeLessThan(field.y + field.height);
  expect(saved.x).toBeGreaterThan(field.x + field.width - 1);
  // Empty script: the stats line and duration row are on the first screen.
  const row = (await page.getByRole('group', { name: 'Target length' }).boundingBox())!;
  const stats = (await page.locator('.studio-stats-line').boundingBox())!;
  const actions = (await page.locator('.studio-editor__actions').boundingBox())!;
  expect(stats.y + stats.height).toBeLessThanOrEqual(actions.y);
  expect(row.y + row.height).toBeLessThanOrEqual(actions.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("the editor's ... menu is four items, and Delete asks first, then offers Undo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/studio#/scripts/new');
  await page.getByLabel('Title', { exact: true }).fill('Delete with undo');
  await expect(page.getByText('Saved')).toBeVisible();
  const scriptId = page.url().split('#/scripts/')[1];
  await page.getByLabel('More script actions').click();
  const menu = page.locator(
    '.studio-editor__actions .studio-overflow[open] .studio-overflow__menu',
  );
  await expect(menu.getByRole('button')).toHaveText([
    'Captions',
    'Send to phone',
    'Present',
    'Delete',
  ]);
  // Present holds the full-screen prompter, the operator window and print in one sheet.
  await menu.getByRole('button', { name: 'Present' }).click();
  const present = page.getByRole('dialog', { name: 'Present' });
  await expect(present.locator('.studio-create-options button')).toHaveText([
    'Present',
    'Operator window',
    'Print or PDF',
  ]);
  await present.getByRole('button', { name: 'Close' }).click();
  // Delete confirms in place of the action row; Cancel puts the row back.
  await page.getByLabel('More script actions').click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  const confirm = page.getByRole('group', { name: 'Delete Delete with undo?' });
  await expect(confirm).toBeVisible();
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await expect(page).toHaveURL(new RegExp(`#/scripts/${scriptId}$`));
  await confirm.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByLabel('More script actions')).toBeFocused();
  await page.getByLabel('More script actions').click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm delete Delete with undo' }).click();
  await expect(page).toHaveURL(/#\/scripts$/);
  const toast = page.locator('.studio-undo');
  await expect(toast).toContainText('Moved to Recently deleted');
  await expect(page.getByRole('status')).toHaveText('Delete with undo moved to Recently deleted.');
  await toast.getByRole('button', { name: 'Undo delete Delete with undo' }).click();
  await expect(toast).toHaveCount(0);
  await expect(
    page.locator('.studio-script-card__main', { hasText: 'Delete with undo' }),
  ).toBeVisible();
});

for (const viewport of [
  { width: 360, height: 780 },
  { width: 390, height: 844 },
]) {
  test(`Aspect and Status always show on one row above the action row at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/studio#/scripts/new');
    await page
      .getByLabel('Script', { exact: true })
      .fill('# Hook\nI film seven videos in two hours.\n# Body\nHere is the system.');
    await expect(page.getByText('Saved')).toBeVisible();
    // No More bar: the two glyph groups are on the page from the start.
    await expect(page.locator('details.studio-more')).toHaveCount(0);
    const aspect = page.getByRole('radiogroup', { name: 'Aspect' });
    const status = page.getByRole('radiogroup', { name: 'Status' });
    await expect(aspect.getByRole('radio')).toHaveText(['9:16', '16:9']);
    await expect(aspect.getByRole('radio', { name: '9:16' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(status).toBeVisible();
    const a = (await aspect.boundingBox())!;
    const b = (await status.boundingBox())!;
    const actions = (await page.locator('.studio-editor__actions').boundingBox())!;
    expect(Math.abs(a.y - b.y)).toBeLessThanOrEqual(2);
    expect(b.x).toBeGreaterThan(a.x + a.width);
    expect(b.x + b.width).toBeLessThanOrEqual(viewport.width - 16);
    for (const box of [a, b]) {
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(actions.y);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await aspect.getByRole('radio', { name: '9:16' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(aspect.getByRole('radio', { name: '16:9' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    );
  });
}

for (const viewport of [
  { width: 360, height: 740 },
  { width: 390, height: 844 },
]) {
  test(`the editor fills the screen: the script grows and the action row sits on the nav at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/studio#/scripts/new');
    await page.getByLabel('Title', { exact: true }).fill('Fill the screen');
    await page
      .getByLabel('Script', { exact: true })
      .fill('# Hook\nI film seven videos in two hours.\n# Body\nHere is the system.');
    await expect(page.getByText('Saved')).toBeVisible();
    const nav = (await page.getByRole('navigation', { name: 'Studio navigation' }).boundingBox())!;
    const actions = (await page.locator('.studio-editor__actions').boundingBox())!;
    const field = (await page.locator('.studio-script-field').boundingBox())!;
    // The action row ends where the nav starts: no empty band between them.
    expect(Math.abs(actions.y + actions.height - nav.y)).toBeLessThanOrEqual(2);
    // The script took the spare height, more than the old fixed 200px box.
    expect(field.height).toBeGreaterThan(220);
    // One screen, no scroll, no overflow.
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    );
    // The raised record button never lands on an action.
    const fab = (await page
      .getByRole('navigation', { name: 'Studio navigation' })
      .getByRole('link', { name: 'Record this script' })
      .boundingBox())!;
    for (const control of await page
      .locator('.studio-editor__actions > :is(a, button), .studio-editor__actions summary')
      .all()) {
      const box = (await control.boundingBox())!;
      const apart =
        box.x + box.width <= fab.x || box.x >= fab.x + fab.width || box.y + box.height <= fab.y;
      expect(apart).toBe(true);
    }
    // With the keyboard up (a shorter visual viewport), the column drops to its natural height.
    await page.evaluate(() => {
      Object.defineProperty(visualViewport, 'height', { value: innerHeight - 300 });
      visualViewport!.dispatchEvent(new Event('resize'));
    });
    await expect(page.locator('.studio-editor')).toHaveClass(/is-keyboard/);
  });
}
