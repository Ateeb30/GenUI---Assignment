/**
 * Breadth-first search over every visible clickable element (links/buttons with a data-id), starting
 * from each variant's homepage, to prove that the configured min_clicks really is the minimum.
 * UI state (open menus, active tabs/slides) is part of the search state.
 * Search typing cannot be explored automatically; on the calm variant every target can also be
 * reached in 2 clicks via search (click the box, type, click a suggestion), which is added analytically.
 */
import { expect, test } from '@playwright/test';
import { minClicks } from '../src/config/optimalPaths';
import { TASK_SETS, VARIANTS, type TaskSet } from '../src/config/tasks';

const targets = (['A', 'B'] as TaskSet[]).flatMap((set) => TASK_SETS[set].map((t) => ({ key: `${set}.${t.id}`, set, id: t.id, path: t.path, query: t.query ?? null })));

for (const variant of VARIANTS) {
  test(`no shorter path exists: ${variant}`, async ({ page }) => {
    await page.goto(`./#/?variant=${variant}`);
    await page.waitForFunction(() => (window as any).__hci);
    const maxDepth = Math.max(...targets.map((t) => minClicks(variant, t.set, t.id)));

    const found: Record<string, { depth: number; seq: string[] }> = await page.evaluate(
      async ({ targets, maxDepth }) => {
        const tick = () => new Promise((r) => setTimeout(r, 0));
        const settle = async () => {
          await tick();
          await tick();
        };
        const hci = (window as any).__hci;
        const loc = () => {
          const h = location.hash.slice(1) || '/';
          const [p, q = ''] = h.split('?');
          return { p, q };
        };
        const stateKey = () => {
          const { p, q } = loc();
          const on = [...document.querySelectorAll('[aria-expanded="true"],[data-state="on"]')]
            .map((e) => e.getAttribute('data-id'))
            .filter(Boolean)
            .sort()
            .join(',');
          return `${p}?${q}|${on}`;
        };
        const visible = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        };
        const clickables = () =>
          [...new Set([...document.querySelectorAll('a[data-id],button[data-id],summary[data-id]')]
            .filter((el) => !el.closest('#task-panel') && !el.hasAttribute('download') && visible(el))
            .map((el) => el.getAttribute('data-id')!))];
        const clickId = (id: string) => {
          const el = [...document.querySelectorAll(`[data-id="${id}"]`)].find(visible) as HTMLElement | undefined;
          if (!el) return false;
          el.click();
          return true;
        };
        const replay = async (seq: string[]) => {
          hci.reset();
          await settle();
          await settle();
          for (const id of seq) {
            if (!clickId(id)) return false;
            await settle();
          }
          return true;
        };
        const matches = (t: (typeof targets)[number]) => {
          const { p, q } = loc();
          if (p !== t.path) return false;
          if (!t.query) return true;
          const params = new URLSearchParams(q);
          return Object.entries(t.query).every(([k, v]) => params.get(k) === v);
        };

        const best: Record<string, { depth: number; seq: string[] }> = {};
        await replay([]);
        const visited = new Set([stateKey()]);
        let frontier: string[][] = [[]];
        for (let depth = 1; depth <= maxDepth && frontier.length; depth++) {
          const next: string[][] = [];
          for (const seq of frontier) {
            if (!(await replay(seq))) continue;
            for (const id of clickables()) {
              if (!(await replay(seq))) break;
              if (!clickId(id)) continue;
              await settle();
              const s = [...seq, id];
              for (const t of targets) if (!best[t.key] && matches(t)) best[t.key] = { depth, seq: s };
              const k = stateKey();
              if (!visited.has(k)) {
                visited.add(k);
                next.push(s);
              }
            }
          }
          if (targets.every((t) => best[t.key])) break;
          frontier = next;
        }
        return best;
      },
      { targets, maxDepth },
    );

    for (const t of targets) {
      const bfs = found[t.key]?.depth ?? Infinity;
      const viaSearch = variant === 'calm' ? 2 : Infinity;
      const actualMin = Math.min(bfs, viaSearch);
      const config = minClicks(variant, t.set, t.id);
      console.log(`${variant.padEnd(8)} ${t.key}  config=${config}  bfs=${bfs === Infinity ? '>' + maxDepth : bfs}${variant === 'calm' ? '  search=2' : ''}  shortest=${found[t.key]?.seq.join(' > ') ?? '(search)'}`);
      expect(actualMin, `${variant} ${t.key}`).toBe(config);
    }
  });
}
