/**
 * Replays every optimal path (src/config/optimalPaths.ts) through the real task runner using real
 * mouse clicks, then checks the logged task rows: success = 1 and clicks == min_clicks.
 */
import { expect, test } from '@playwright/test';
import { OPTIMAL_PATHS, minClicks } from '../src/config/optimalPaths';
import { TASK_SETS, VARIANTS, type TaskSet } from '../src/config/tasks';

for (const variant of VARIANTS) {
  for (const set of ['A', 'B'] as TaskSet[]) {
    test(`optimal paths: ${variant} / set ${set}`, async ({ page }) => {
      const pid = `VERIFY-${variant.toUpperCase()}-${set}`;
      await page.goto(`./#/?variant=${variant}&pid=${pid}&set=${set}`);
      await page.locator('[data-id="intro-begin"]').click();

      for (const task of TASK_SETS[set]) {
        const path = OPTIMAL_PATHS[variant][set][task.id];
        await page.locator('[data-id="panel-start"]').click();
        for (const step of path.steps) {
          if (typeof step === 'string') await page.locator(`[data-id="${step}"]:visible`).first().click();
          else await page.keyboard.type(step.type);
        }
        await expect(page.locator('#task-panel')).toContainText('Task complete');
        await page.locator('[data-id="panel-next"]').click();
      }
      await expect(page).toHaveURL(/#\/study\/questionnaire/);

      const rows = await page.evaluate(() => JSON.parse(localStorage.getItem('hci.tasks') ?? '[]'));
      expect(rows).toHaveLength(4);
      for (const task of TASK_SETS[set]) {
        const row = rows.find((r: { task: string }) => r.task === task.id);
        const expected = minClicks(variant, set, task.id);
        console.log(`${variant.padEnd(8)} ${set} ${task.id}  logged clicks=${row.clicks}  min_clicks=${row.min_clicks}  config=${expected}  success=${row.success}`);
        expect(row.success).toBe(1);
        expect(row.min_clicks).toBe(expected);
        expect(row.clicks).toBe(expected);
        expect(row.errors).toBe(0);
        expect(row.variant).toBe(variant);
        expect(row.condition).toBe(variant === 'default' ? 'default' : 'adaptive');
      }
    });
  }
}
