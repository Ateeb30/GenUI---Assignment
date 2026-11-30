import { useState } from 'react';
import { OPTIMAL_PATHS, clickSteps } from '../../config/optimalPaths';
import { TASK_SETS, VARIANTS, variantLabel, type TaskSet } from '../../config/tasks';
import {
  clearAll,
  deleteParticipant,
  downloadText,
  eventsCsv,
  flushEvents,
  getEvents,
  getSessions,
  getTasks,
  sessionsCsv,
  tasksCsv,
} from '../../study/storage';

const btn = 'focus-ring inline-flex h-11 items-center rounded-lg px-4 text-sm font-semibold';

export function AdminPage() {
  const [, refresh] = useState(0);
  const [linkPid, setLinkPid] = useState('P01');
  flushEvents();
  const sessions = Object.values(getSessions()).sort((a, b) => a.pid.localeCompare(b.pid, undefined, { numeric: true }));
  const tasks = getTasks();
  const events = getEvents();
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const bytes = ['hci.sessions', 'hci.tasks', 'hci.events'].reduce((n, k) => n + (localStorage.getItem(k)?.length ?? 0), 0);
  const base = window.location.href.split('#')[0].split('?')[0];

  return (
    <div className="min-h-screen bg-slate-100 py-10 text-slate-800" style={{ fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div className="mx-auto max-w-site space-y-8 px-6">
        <header className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold">Researcher panel</h1>
            <p className="mt-1 text-sm text-slate-500">
              {sessions.length} sessions · {tasks.length} task rows · {events.length} logged events · {(bytes / 1024).toFixed(0)} KB of ~5 MB browser storage
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" className={`${btn} bg-slate-800 text-white`} onClick={() => downloadText(`tasks_${stamp}.csv`, tasksCsv())}>
              Download tasks CSV
            </button>
            <button type="button" className={`${btn} bg-slate-800 text-white`} onClick={() => downloadText(`sessions_${stamp}.csv`, sessionsCsv())}>
              Download sessions CSV
            </button>
            <button type="button" className={`${btn} border border-slate-300 bg-white`} onClick={() => downloadText(`clicks_${stamp}.csv`, eventsCsv())}>
              Download click log CSV
            </button>
            <button
              type="button"
              className={`${btn} border border-red-300 bg-white text-red-700`}
              onClick={() => {
                if (window.prompt('Type DELETE to erase ALL study data in this browser. Export first!') === 'DELETE') {
                  clearAll();
                  refresh((x) => x + 1);
                }
              }}
            >
              Clear all data
            </button>
          </div>
        </header>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Sessions</h2>
          {sessions.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No sessions yet.</p>
          ) : (
            <table className="mt-4 w-full text-sm">
              <thead className="text-left text-slate-500">
                <tr>
                  {['pid', 'mood', 'order', 'adaptive variant', 'SUS adaptive', 'SUS default', 'SAM pre', 'SAM post A', 'SAM post D', 'tasks', 'preference', ''].map((h) => (
                    <th key={h} className="pb-2 pr-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => {
                  const rows = tasks.filter((t) => t.pid === s.pid);
                  return (
                    <tr key={s.pid} className="border-t border-slate-200">
                      <td className="py-2 pr-3 font-semibold">{s.pid}</td>
                      <td className="pr-3">{s.mood}</td>
                      <td className="pr-3">{s.order}</td>
                      <td className="pr-3">{s.variant}</td>
                      <td className="pr-3">{s.sus_adaptive ?? '–'}</td>
                      <td className="pr-3">{s.sus_default ?? '–'}</td>
                      <td className="pr-3">{s.sam_pre ?? '–'}</td>
                      <td className="pr-3">{s.sam_post_adaptive ?? '–'}</td>
                      <td className="pr-3">{s.sam_post_default ?? '–'}</td>
                      <td className="pr-3">
                        {rows.filter((r) => r.success).length}/{rows.length} ok
                      </td>
                      <td className="max-w-[220px] truncate pr-3" title={s.preference_text}>
                        {s.preference_text || '–'}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="text-red-700 underline"
                          onClick={() => {
                            if (window.confirm(`Delete all data for ${s.pid}?`)) {
                              deleteParticipant(s.pid);
                              refresh((x) => x + 1);
                            }
                          }}
                        >
                          delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <p className="mt-4 text-xs text-slate-500">Data lives in this browser’s localStorage only. Run every session on the same laptop and browser, and export before clearing browser data.</p>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Study links</h2>
          <label className="mt-3 flex items-center gap-3 text-sm">
            Participant ID
            <input value={linkPid} onChange={(e) => setLinkPid(e.target.value.trim())} className="h-10 w-32 rounded-md border border-slate-300 px-3" />
          </label>
          <div className="mt-4 space-y-1 font-mono text-xs">
            <div>
              Full flow: {base}#/start?pid={linkPid}
            </div>
            {VARIANTS.flatMap((v) =>
              (['A', 'B'] as TaskSet[]).map((set) => (
                <div key={v + set}>
                  {variantLabel[v].padEnd(22, ' ')} set {set}: {base}#/?variant={v}&amp;pid={linkPid}&amp;set={set}
                </div>
              )),
            )}
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Optimal paths (min_clicks)</h2>
          <table className="mt-4 w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="pb-2 pr-3 font-medium">Variant</th>
                <th className="pb-2 pr-3 font-medium">Set</th>
                <th className="pb-2 pr-3 font-medium">Task</th>
                <th className="pb-2 pr-3 font-medium">min</th>
                <th className="pb-2 font-medium">Path</th>
              </tr>
            </thead>
            <tbody>
              {VARIANTS.flatMap((v) =>
                (['A', 'B'] as TaskSet[]).flatMap((set) =>
                  TASK_SETS[set].map((t) => {
                    const p = OPTIMAL_PATHS[v][set][t.id];
                    return (
                      <tr key={v + set + t.id} className="border-t border-slate-200">
                        <td className="py-1.5 pr-3">{variantLabel[v]}</td>
                        <td className="pr-3">{set}</td>
                        <td className="pr-3">
                          {t.id} {t.label}
                        </td>
                        <td className="pr-3 font-semibold">{clickSteps(p).length}</td>
                        <td className="text-slate-600">{p.note}</td>
                      </tr>
                    );
                  }),
                ),
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
