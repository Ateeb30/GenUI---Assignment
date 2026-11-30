/** End-to-end check of the study flow, counterbalancing, logging, back-button, timeout and CSV output. */
import { expect, test, type Page } from '@playwright/test';

async function answerQuestionnaire(page: Page, susValue: number, sam: number) {
  await expect(page).toHaveURL(/#\/study\/questionnaire/);
  for (let i = 1; i <= 10; i++) await page.locator(`[data-id="sus-${i}-${susValue}"]`).check();
  await page.locator(`label:has([data-id="sam-post-${sam}"])`).click();
  await page.locator('[data-id="questionnaire-submit"]').click();
}

async function giveUpAll(page: Page) {
  for (let i = 0; i < 4; i++) {
    await page.locator('[data-id="panel-start"]').click();
    await page.locator('[data-id="panel-giveup"]').click();
    await page.locator('[data-id="panel-next"]').click();
  }
}

test('full flow: odd pid = adaptive first, CSVs are complete', async ({ page }) => {
  await page.goto('./#/start?pid=P03');
  await expect(page.locator('body')).toContainText('adaptive UI first');
  await page.locator('[data-id="start-continue"]').click();
  await page.locator('[data-id="mood-frustrated"]').click();
  await page.locator('label:has([data-id="sam-pre-3"])').click();
  await page.locator('[data-id="start-begin"]').click();

  // Part 1: calm, set A. Task 1 is done with 2 extra clicks and one Back press.
  await expect(page.locator('body')).toContainText('Part 1 of 2');
  await page.locator('[data-id="intro-begin"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-variant', 'calm');
  await expect(page.locator('#nav[data-aoi="nav"]')).toBeVisible();
  await expect(page.locator('#hero[data-aoi="hero"]')).toBeVisible();
  await expect(page.locator('#content-grid[data-aoi="content-grid"]')).toBeVisible();
  await expect(page.locator('#task-panel[data-aoi="task-panel"]')).toBeVisible();

  await page.locator('[data-id="panel-start"]').click();
  await page.locator('[data-id="quick-about"]').click();
  await page.goBack();
  await page.locator('[data-id="calm-cat-air-conditioners"]').click();
  await expect(page.locator('#task-panel')).toContainText('Task complete');
  await page.locator('[data-id="panel-next"]').click();
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-id="panel-start"]').click();
    await page.locator('[data-id="panel-giveup"]').click();
    await page.locator('[data-id="panel-next"]').click();
  }
  await answerQuestionnaire(page, 4, 6);

  // Part 2: default, set B.
  await expect(page.locator('body')).toContainText('Part 2 of 2');
  await page.locator('[data-id="intro-begin"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-variant', 'default');
  await expect(page.locator('[data-id="search-input"]')).toHaveCount(0); // default has no search
  await giveUpAll(page);
  await answerQuestionnaire(page, 2, 4);

  await page.locator('[data-id="preference-text"]').fill('The first one, it was simpler, "really".');
  await page.locator('[data-id="preference-submit"]').click();
  await expect(page.locator('body')).toContainText('Thank you');

  const data = await page.evaluate(() => ({
    tasks: JSON.parse(localStorage.getItem('hci.tasks') ?? '[]'),
    sessions: JSON.parse(localStorage.getItem('hci.sessions') ?? '{}'),
    events: JSON.parse(localStorage.getItem('hci.events') ?? '[]'),
  }));
  expect(data.tasks).toHaveLength(8);
  const t1 = data.tasks[0];
  expect(t1).toMatchObject({ pid: 'P03', mood: 'Frustrated', condition: 'adaptive', variant: 'calm', set: 'A', task: 'T1', success: 1, clicks: 2, min_clicks: 1, errors: 1, back_count: 1 });
  expect(data.tasks.slice(4).every((r: any) => r.condition === 'default' && r.set === 'B' && r.success === 0 && r.time_s === 120)).toBe(true);

  const s = data.sessions.P03;
  // SUS: all 4s -> odd items 3 each, even items 1 each -> (15+5)*2.5 = 50; all 2s -> (5+15)*2.5 = 50
  expect(s).toMatchObject({ mood: 'Frustrated', order: 'adaptive-first', variant: 'calm', sus_adaptive: 50, sus_default: 50, sam_pre: 3, sam_post_adaptive: 6, sam_post_default: 4 });

  const clicks = data.events.filter((e: any) => e.type === 'click');
  expect(clicks.length).toBeGreaterThan(20);
  const c = clicks.find((e: any) => e.data_id === 'quick-about');
  expect(c).toMatchObject({ pid: 'P03', variant: 'calm', condition: 'adaptive', set: 'A', task: 'T1', counted: 1, viewport_w: 1366, viewport_h: 768 });
  expect(typeof c.x).toBe('number');
  expect(data.events.some((e: any) => e.type === 'back' && e.task === 'T1')).toBe(true);

  // CSV export from the admin page. The CSV text is captured when the app builds the download
  // (real file downloads make Edge drop the next test's browser context under Playwright).
  await page.goto('./#/admin');
  await page.evaluate(() => {
    const w = window as any;
    w.__csv = [];
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (b: Blob) => {
      b.text().then((t) => w.__csv.push({ t }));
      return orig(b);
    };
    HTMLAnchorElement.prototype.click = function () {
      w.__csv.push({ name: this.download });
    };
  });
  await page.getByText('Download sessions CSV').click();
  await page.getByText('Download tasks CSV').click();
  await page.waitForFunction(() => (window as any).__csv.filter((x: any) => x.t).length === 2);
  const captured = await page.evaluate(() => (window as any).__csv);
  const names = captured.filter((x: any) => x.name).map((x: any) => x.name);
  expect(names[0]).toMatch(/^sessions_.*\.csv$/);
  expect(names[1]).toMatch(/^tasks_.*\.csv$/);
  const [csv, csv2] = captured.filter((x: any) => x.t).map((x: any) => x.t as string);
  expect(csv).toContain('pid,mood,order,variant,sus_adaptive,sus_default,sam_pre,sam_post_adaptive,sam_post_default,preference_text');
  expect(csv).toContain('P03,Frustrated,adaptive-first,calm,50,50,3,6,4,"The first one, it was simpler, ""really""."');
  expect(csv2).toContain('pid,mood,condition,variant,set,task,success,time_s,clicks,min_clicks,errors');
  expect(csv2.trim().split('\n')).toHaveLength(9);
});

test('even pid = default first, Neutral -> standard', async ({ page }) => {
  await page.goto('./#/start?pid=P08');
  await page.locator('[data-id="start-continue"]').click();
  await page.locator('[data-id="mood-neutral"]').click();
  await page.locator('label:has([data-id="sam-pre-5"])').click();
  await page.locator('[data-id="start-begin"]').click();
  await page.locator('[data-id="intro-begin"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-variant', 'default');
  await expect(page.locator('#task-panel')).toContainText('Find the product page that lists Haier Air Conditioners');
  await giveUpAll(page);
  await answerQuestionnaire(page, 3, 5);
  await page.locator('[data-id="intro-begin"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-variant', 'standard');
  await expect(page.locator('#task-panel')).toContainText('Refrigerators');
});

test('120 s limit records a failure with time_s = 120', async ({ page }) => {
  await page.clock.install();
  await page.goto('./#/?variant=explore&pid=P11&set=B&mood=Delighted');
  await page.locator('[data-id="intro-begin"]').click();
  await page.locator('[data-id="panel-start"]').click();
  await page.locator('[data-id="tile-dealers"]').click();
  await page.clock.fastForward(121_000);
  await expect(page.locator('#task-panel')).toContainText('Task ended');
  const rows = await page.evaluate(() => JSON.parse(localStorage.getItem('hci.tasks') ?? '[]'));
  expect(rows[0]).toMatchObject({ pid: 'P11', mood: 'Delighted', variant: 'explore', set: 'B', task: 'T1', success: 0, time_s: 120, clicks: 1, min_clicks: 1 });
});

test('forms show a confirmation and store nothing', async ({ page }) => {
  await page.goto('./#/support/service-appointment?variant=default');
  await page.locator('[data-id="appointment-name"]').fill('Test Name');
  await page.locator('[data-id="appointment-submit"]').click();
  await expect(page.locator('body')).toContainText('nothing was sent or saved');
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(stored).not.toContain('Test Name');
});
