import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import {
  TASK_SETS,
  TASK_TIME_LIMIT_S,
  isVariant,
  matchesTarget,
  moodToVariant,
  type Condition,
  type Mood,
  type TaskDef,
  type TaskSet,
  type Variant,
} from '../config/tasks';
import { minClicks } from '../config/optimalPaths';
import { addEvent, addTask, flushEvents, getSession, getTasks, susScore, upsertSession, type EventRow } from './storage';

export interface Part {
  variant: Variant;
  condition: Condition;
  set: TaskSet;
}
export type Phase = 'intro' | 'tasks' | 'questionnaire' | 'preference' | 'done';
export type TaskState = 'idle' | 'running' | 'result';

export interface Run {
  mode: 'full' | 'single';
  pid: string;
  parts: Part[];
  partIndex: number;
  phase: Phase;
  taskIndex: number;
  taskState: TaskState;
  taskStartMs: number;
  clicks: number;
  backCount: number;
  lastSuccess: boolean | null;
}

const K_RUN = 'hci.run';
const K_VARIANT = 'hci.variant';

function loadRun(): Run | null {
  try {
    const raw = sessionStorage.getItem(K_RUN);
    return raw ? (JSON.parse(raw) as Run) : null;
  } catch {
    return null;
  }
}
function saveRun(run: Run | null) {
  try {
    if (run) sessionStorage.setItem(K_RUN, JSON.stringify(run));
    else sessionStorage.removeItem(K_RUN);
  } catch {
    /* ignore */
  }
}
function loadBrowseVariant(): Variant {
  // Read ?variant= synchronously on first render (hash or normal query) so the page never re-lays out.
  const hashQuery = window.location.hash.split('?')[1] ?? '';
  const fromUrl = new URLSearchParams(hashQuery).get('variant') ?? new URLSearchParams(window.location.search).get('variant');
  if (isVariant(fromUrl)) return fromUrl;
  try {
    const v = sessionStorage.getItem(K_VARIANT);
    return isVariant(v) ? v : 'default';
  } catch {
    return 'default';
  }
}

export const conditionOf = (v: Variant): Condition => (v === 'default' ? 'default' : 'adaptive');

/** Parse a participant number from ids such as "P01", "p7", "12". */
export function pidNumber(pid: string): number | null {
  const m = pid.match(/(\d+)(?!.*\d)/);
  return m ? parseInt(m[1], 10) : null;
}
export const adaptiveFirstFor = (pid: string) => {
  const n = pidNumber(pid);
  return n === null ? true : n % 2 === 1;
};

interface Ctx {
  run: Run | null;
  variant: Variant;
  siteKey: number;
  part: Part | null;
  task: TaskDef | null;
  setBrowseVariant: (v: Variant) => void;
  startFullRun: (pid: string, mood: Mood, sam: number) => void;
  startSingleRun: (pid: string, variant: Variant, set: TaskSet, mood?: Mood | null, sam?: number | null) => boolean;
  beginPart: () => void;
  startTask: () => void;
  giveUp: () => void;
  nextTask: () => void;
  submitQuestionnaire: (items: number[], sam: number) => void;
  submitPreference: (text: string) => void;
  endRun: () => void;
}

const RunCtx = createContext<Ctx | null>(null);
export const useRun = () => {
  const c = useContext(RunCtx);
  if (!c) throw new Error('useRun outside RunProvider');
  return c;
};

function describe(el: Element): string {
  const withId = el.closest('[data-id]');
  if (withId) return withId.getAttribute('data-id') ?? '';
  const tag = el.tagName.toLowerCase();
  const region = el.closest('[data-aoi]')?.getAttribute('data-aoi');
  return `${region ? region + ':' : ''}${tag}`;
}

export function RunProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navType = useNavigationType();

  const [run, setRunState] = useState<Run | null>(loadRun);
  const [browseVariant, setBrowseVariantState] = useState<Variant>(loadBrowseVariant);
  const [siteKey, setSiteKey] = useState(0);
  const runRef = useRef(run);
  runRef.current = run;

  const setRun = useCallback((next: Run | null) => {
    runRef.current = next;
    saveRun(next);
    setRunState(next);
  }, []);
  const patchRun = useCallback((patch: Partial<Run>) => {
    const cur = runRef.current;
    if (cur) setRun({ ...cur, ...patch });
  }, [setRun]);

  const part = run ? run.parts[run.partIndex] ?? null : null;
  const task = run && part && run.phase === 'tasks' ? TASK_SETS[part.set][run.taskIndex] ?? null : null;
  const variant: Variant = run && part && run.phase === 'tasks' ? part.variant : browseVariant;

  useEffect(() => {
    document.documentElement.dataset.variant = variant;
  }, [variant]);

  const setBrowseVariant = useCallback((v: Variant) => {
    try {
      sessionStorage.setItem(K_VARIANT, v);
    } catch {
      /* ignore */
    }
    setBrowseVariantState(v);
  }, []);

  // ---------- event logging ----------
  const routeRef = useRef('');
  routeRef.current = location.pathname + location.search;

  const baseEvent = useCallback((): Omit<EventRow, 'type' | 'data_id' | 'x' | 'y' | 'counted'> | null => {
    const r = runRef.current;
    if (!r || r.phase === 'done') return null;
    const p = r.parts[r.partIndex];
    if (!p) return null;
    return {
      pid: r.pid,
      variant: p.variant,
      condition: p.condition,
      set: p.set,
      task: r.phase === 'tasks' ? TASK_SETS[p.set][r.taskIndex]?.id ?? '' : '',
      phase: r.phase === 'tasks' ? `tasks:${r.taskState}` : r.phase,
      timestamp_ms: Date.now(),
      route: routeRef.current,
      scroll_y: Math.round(window.scrollY),
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
    };
  }, []);

  const logMarker = useCallback((type: EventRow['type'], dataId = '') => {
    const b = baseEvent();
    if (b) addEvent({ ...b, type, data_id: dataId, x: '', y: '', counted: 0 });
  }, [baseEvent]);

  useEffect(() => {
    let lastLabel: { control: Element | null; t: number } = { control: null, t: 0 };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || !(target instanceof Element)) return;
      // A click on a <label> also fires a synthetic click on its input: log it only once.
      if (lastLabel.control === target && performance.now() - lastLabel.t < 150) return;
      const label = target.closest('label');
      lastLabel = label && label.control !== target ? { control: label.control, t: performance.now() } : { control: null, t: 0 };

      const b = baseEvent();
      if (!b) return;
      const r = runRef.current!;
      const inPanel = !!target.closest('#task-panel');
      const counted = r.phase === 'tasks' && r.taskState === 'running' && !inPanel;
      addEvent({ ...b, type: 'click', data_id: describe(target), x: Math.round(e.clientX), y: Math.round(e.clientY), counted: counted ? 1 : 0 });
      if (counted) {
        const next = { ...r, clicks: r.clicks + 1 };
        runRef.current = next;
        saveRun(next);
        setRunState(next);
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [baseEvent]);

  // ---------- back / forward detection ----------
  const lastIdx = useRef<number | null>(null);
  useEffect(() => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? null;
    if (navType === 'POP' && lastIdx.current !== null && idx !== null && idx !== lastIdx.current) {
      const isBack = idx < lastIdx.current;
      logMarker(isBack ? 'back' : 'forward');
      const r = runRef.current;
      if (isBack && r && r.phase === 'tasks' && r.taskState === 'running') patchRun({ backCount: r.backCount + 1 });
    }
    lastIdx.current = idx;
  }, [location, navType, logMarker, patchRun]);

  // ---------- task completion ----------
  const finishTask = useCallback((success: boolean) => {
    const r = runRef.current;
    if (!r || r.phase !== 'tasks' || r.taskState !== 'running') return;
    const p = r.parts[r.partIndex];
    const t = TASK_SETS[p.set][r.taskIndex];
    const elapsed = (Date.now() - r.taskStartMs) / 1000;
    const time_s = success ? Math.min(TASK_TIME_LIMIT_S, Math.round(elapsed * 10) / 10) : TASK_TIME_LIMIT_S;
    const min = minClicks(p.variant, p.set, t.id);
    addTask({
      pid: r.pid,
      mood: getSession(r.pid)?.mood ?? '',
      condition: p.condition,
      variant: p.variant,
      set: p.set,
      task: t.id,
      success: success ? 1 : 0,
      time_s,
      clicks: r.clicks,
      min_clicks: min,
      errors: Math.max(0, r.clicks - min),
      back_count: r.backCount,
      started_at: new Date(r.taskStartMs).toISOString(),
    });
    logMarker(success ? 'task_success' : 'task_fail');
    patchRun({ taskState: 'result', lastSuccess: success });
    flushEvents();
  }, [logMarker, patchRun]);

  // Success as soon as the target route is reached.
  useEffect(() => {
    const r = runRef.current;
    if (!r || r.phase !== 'tasks' || r.taskState !== 'running') return;
    const p = r.parts[r.partIndex];
    const t = TASK_SETS[p.set][r.taskIndex];
    if (t && matchesTarget(t, location.pathname, location.search)) finishTask(true);
  }, [location, finishTask]);

  // 120 s limit (survives reloads because the start time is stored).
  useEffect(() => {
    if (!run || run.phase !== 'tasks' || run.taskState !== 'running') return;
    const remaining = run.taskStartMs + TASK_TIME_LIMIT_S * 1000 - Date.now();
    const id = window.setTimeout(() => finishTask(false), Math.max(0, remaining));
    return () => window.clearTimeout(id);
  }, [run?.phase, run?.taskState, run?.taskStartMs, finishTask]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- flow actions ----------
  const goHomeFresh = useCallback((replace = false) => {
    setSiteKey((k) => k + 1);
    navigate('/', { replace });
    window.scrollTo(0, 0);
  }, [navigate]);

  const startFullRun = useCallback((pid: string, mood: Mood, sam: number) => {
    const adaptive = moodToVariant[mood];
    const adaptiveFirst = adaptiveFirstFor(pid);
    const parts: Part[] = adaptiveFirst
      ? [{ variant: adaptive, condition: 'adaptive', set: 'A' }, { variant: 'default', condition: 'default', set: 'B' }]
      : [{ variant: 'default', condition: 'default', set: 'A' }, { variant: adaptive, condition: 'adaptive', set: 'B' }];
    upsertSession(pid, { mood, sam_pre: sam, order: adaptiveFirst ? 'adaptive-first' : 'default-first', variant: adaptive });
    setRun({ mode: 'full', pid, parts, partIndex: 0, phase: 'intro', taskIndex: 0, taskState: 'idle', taskStartMs: 0, clicks: 0, backCount: 0, lastSuccess: null });
    navigate('/study/intro', { replace: true });
  }, [navigate, setRun]);

  const startSingleRun = useCallback((pid: string, v: Variant, set: TaskSet, mood?: Mood | null, sam?: number | null) => {
    const cur = runRef.current;
    const p0 = cur?.parts[0];
    if (cur && cur.mode === 'single' && cur.pid === pid && p0?.variant === v && p0.set === set) return false; // same link reloaded
    const condition = conditionOf(v);
    const existing = getSession(pid);
    const firstForPid = !getTasks().some((t) => t.pid === pid);
    const patch: Parameters<typeof upsertSession>[1] = {};
    if (mood) patch.mood = mood;
    if (sam) patch.sam_pre = sam;
    if (condition === 'adaptive') patch.variant = v;
    else if (mood && !existing?.variant) patch.variant = moodToVariant[mood];
    if (!existing || existing.order === 'single') patch.order = firstForPid ? (condition === 'adaptive' ? 'adaptive-first' : 'default-first') : existing?.order ?? 'single';
    upsertSession(pid, patch);
    setRun({ mode: 'single', pid, parts: [{ variant: v, condition, set }], partIndex: 0, phase: 'intro', taskIndex: 0, taskState: 'idle', taskStartMs: 0, clicks: 0, backCount: 0, lastSuccess: null });
    return true;
  }, [setRun]);

  const beginPart = useCallback(() => {
    patchRun({ phase: 'tasks', taskIndex: 0, taskState: 'idle', clicks: 0, backCount: 0, lastSuccess: null });
    goHomeFresh(true);
  }, [patchRun, goHomeFresh]);

  const startTask = useCallback(() => {
    patchRun({ taskState: 'running', taskStartMs: Date.now(), clicks: 0, backCount: 0, lastSuccess: null });
    logMarker('task_start');
    goHomeFresh();
  }, [patchRun, logMarker, goHomeFresh]);

  const giveUp = useCallback(() => finishTask(false), [finishTask]);

  const nextTask = useCallback(() => {
    const r = runRef.current;
    if (!r) return;
    if (r.taskIndex < 3) {
      patchRun({ taskIndex: r.taskIndex + 1, taskState: 'idle', clicks: 0, backCount: 0, lastSuccess: null });
      goHomeFresh();
    } else {
      patchRun({ phase: 'questionnaire', taskState: 'idle' });
      navigate('/study/questionnaire', { replace: true });
    }
  }, [patchRun, goHomeFresh, navigate]);

  const submitQuestionnaire = useCallback((items: number[], sam: number) => {
    const r = runRef.current;
    if (!r) return;
    const p = r.parts[r.partIndex];
    const score = susScore(items);
    const s = p.condition === 'adaptive'
      ? upsertSession(r.pid, { sus_adaptive: score, sus_items_adaptive: items, sam_post_adaptive: sam })
      : upsertSession(r.pid, { sus_default: score, sus_items_default: items, sam_post_default: sam });
    if (r.partIndex + 1 < r.parts.length) {
      patchRun({ partIndex: r.partIndex + 1, phase: 'intro', taskIndex: 0, taskState: 'idle' });
      navigate('/study/intro', { replace: true });
    } else if (r.mode === 'full' || (s.sus_adaptive !== null && s.sus_default !== null && !s.preference_text)) {
      patchRun({ phase: 'preference' });
      navigate('/study/preference', { replace: true });
    } else {
      patchRun({ phase: 'done' });
      navigate('/study/done', { replace: true });
    }
  }, [patchRun, navigate]);

  const submitPreference = useCallback((text: string) => {
    const r = runRef.current;
    if (!r) return;
    upsertSession(r.pid, { preference_text: text });
    patchRun({ phase: 'done' });
    navigate('/study/done', { replace: true });
  }, [patchRun, navigate]);

  const endRun = useCallback(() => {
    flushEvents();
    setRun(null);
  }, [setRun]);

  // Test hook used by the automated path verification (resets the site to a fresh homepage).
  useEffect(() => {
    (window as unknown as { __hci: unknown }).__hci = {
      reset: () => goHomeFresh(true),
      run: () => runRef.current,
    };
  }, [goHomeFresh]);

  const value = useMemo<Ctx>(() => ({
    run, variant, siteKey, part, task, setBrowseVariant, startFullRun, startSingleRun, beginPart, startTask, giveUp, nextTask, submitQuestionnaire, submitPreference, endRun,
  }), [run, variant, siteKey, part, task, setBrowseVariant, startFullRun, startSingleRun, beginPart, startTask, giveUp, nextTask, submitQuestionnaire, submitPreference, endRun]);

  return <RunCtx.Provider value={value}>{children}</RunCtx.Provider>;
}
