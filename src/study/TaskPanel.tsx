import { useRun } from './RunContext';

/**
 * Fixed bottom-right panel (AOI "task-panel"). No ticking timer is shown, to avoid drawing gaze.
 * While a task is not running, a light overlay stops the participant from browsing ahead.
 */
export function TaskPanel() {
  const { run, task, startTask, giveUp, nextTask } = useRun();
  if (!run || run.phase !== 'tasks' || !task) return null;
  const n = run.taskIndex + 1;
  const partLabel = run.parts.length > 1 ? `Part ${run.partIndex + 1} of ${run.parts.length} · ` : '';

  return (
    <>
      {run.taskState !== 'running' && <div className="fixed inset-0 z-40 bg-white/55" data-id="task-overlay" aria-hidden />}
      <aside
        id="task-panel"
        data-aoi="task-panel"
        className="fixed bottom-4 right-4 z-50 w-[320px] rounded-xl border border-slate-300 bg-white p-4 text-slate-800 shadow-xl"
        style={{ fontFamily: "'Segoe UI', system-ui, sans-serif" }}
      >
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {partLabel}Task {n} of 4
        </div>

        {run.taskState === 'result' ? (
          <>
            <p className="mt-2 text-base font-semibold" role="status">
              {run.lastSuccess ? '✓ Task complete' : 'Task ended. Let’s move on.'}
            </p>
            <button
              type="button"
              data-id="panel-next"
              onClick={nextTask}
              className="focus-ring mt-3 h-11 w-full rounded-lg bg-slate-800 text-sm font-semibold text-white hover:bg-slate-700"
            >
              {run.taskIndex < 3 ? 'Next task' : 'Continue to questionnaire'}
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 min-h-[48px] text-[15px] leading-snug">{task.prompt}</p>
            {run.taskState === 'idle' ? (
              <>
                <p className="mt-1 text-xs text-slate-500">Time limit: 2 minutes. The task ends by itself when you reach the right page.</p>
                <button
                  type="button"
                  data-id="panel-start"
                  onClick={startTask}
                  className="focus-ring mt-3 h-11 w-full rounded-lg bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Start
                </button>
              </>
            ) : (
              <button
                type="button"
                data-id="panel-giveup"
                onClick={giveUp}
                className="focus-ring mt-3 h-11 w-full rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Give up
              </button>
            )}
          </>
        )}
      </aside>
    </>
  );
}
