// localStorage persistence + CSV export. No personal data is stored: only pid, mood, ratings,
// task metrics, click coordinates and element ids. Form field values are never read.
import type { Condition, Mood, TaskId, TaskSet, Variant } from '../config/tasks';

const K_SESSIONS = 'hci.sessions';
const K_TASKS = 'hci.tasks';
const K_EVENTS = 'hci.events';

export interface SessionRecord {
  pid: string;
  mood: Mood | '';
  order: 'adaptive-first' | 'default-first' | 'single';
  variant: Variant | ''; // the adaptive variant for this participant
  sus_adaptive: number | null;
  sus_default: number | null;
  sus_items_adaptive: number[] | null;
  sus_items_default: number[] | null;
  sam_pre: number | null;
  sam_post_adaptive: number | null;
  sam_post_default: number | null;
  preference_text: string;
  created_at: string;
  updated_at: string;
}

export interface TaskRow {
  pid: string;
  mood: Mood | '';
  condition: Condition;
  variant: Variant;
  set: TaskSet;
  task: TaskId;
  success: 0 | 1;
  time_s: number;
  clicks: number;
  min_clicks: number;
  errors: number;
  back_count: number;
  started_at: string;
}

export interface EventRow {
  pid: string;
  variant: Variant;
  condition: Condition;
  set: TaskSet;
  task: TaskId | '';
  phase: string;
  type: 'click' | 'back' | 'forward' | 'task_start' | 'task_success' | 'task_fail';
  timestamp_ms: number;
  route: string;
  data_id: string;
  x: number | '';
  y: number | '';
  scroll_y: number;
  viewport_w: number;
  viewport_h: number;
  counted: 0 | 1;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('localStorage write failed', e);
    alert('Could not save study data (browser storage full or blocked). Export CSVs from /admin now.');
  }
}

export const getSessions = () => read<Record<string, SessionRecord>>(K_SESSIONS, {});
export const getSession = (pid: string): SessionRecord | undefined => getSessions()[pid];
export const getTasks = () => read<TaskRow[]>(K_TASKS, []);
export const getEvents = () => read<EventRow[]>(K_EVENTS, []);

export function emptySession(pid: string): SessionRecord {
  const now = new Date().toISOString();
  return {
    pid,
    mood: '',
    order: 'single',
    variant: '',
    sus_adaptive: null,
    sus_default: null,
    sus_items_adaptive: null,
    sus_items_default: null,
    sam_pre: null,
    sam_post_adaptive: null,
    sam_post_default: null,
    preference_text: '',
    created_at: now,
    updated_at: now,
  };
}

export function upsertSession(pid: string, patch: Partial<SessionRecord>): SessionRecord {
  const all = getSessions();
  const next = { ...(all[pid] ?? emptySession(pid)), ...patch, pid, updated_at: new Date().toISOString() };
  all[pid] = next;
  write(K_SESSIONS, all);
  return next;
}

export function addTask(row: TaskRow) {
  const all = getTasks();
  all.push(row);
  write(K_TASKS, all);
}

// Events are buffered briefly so a burst of clicks does not rewrite storage each time.
let buffer: EventRow[] = [];
let flushTimer: number | undefined;
export function addEvent(row: EventRow) {
  buffer.push(row);
  if (flushTimer === undefined) flushTimer = window.setTimeout(flushEvents, 300);
}
export function flushEvents() {
  if (flushTimer !== undefined) window.clearTimeout(flushTimer);
  flushTimer = undefined;
  if (!buffer.length) return;
  const all = getEvents();
  all.push(...buffer);
  buffer = [];
  write(K_EVENTS, all);
}
window.addEventListener('pagehide', flushEvents);

export function deleteParticipant(pid: string) {
  flushEvents();
  const s = getSessions();
  delete s[pid];
  write(K_SESSIONS, s);
  write(K_TASKS, getTasks().filter((t) => t.pid !== pid));
  write(K_EVENTS, getEvents().filter((e) => e.pid !== pid));
}

export function clearAll() {
  buffer = [];
  localStorage.removeItem(K_SESSIONS);
  localStorage.removeItem(K_TASKS);
  localStorage.removeItem(K_EVENTS);
}

// ---------- CSV ----------
function csvCell(v: unknown): string {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export function toCsv(headers: string[], rows: Record<string, unknown>[]): string {
  return [headers.join(','), ...rows.map((r) => headers.map((h) => csvCell(r[h])).join(','))].join('\r\n');
}

export const TASK_HEADERS = ['pid', 'mood', 'condition', 'variant', 'set', 'task', 'success', 'time_s', 'clicks', 'min_clicks', 'errors', 'back_count', 'started_at'];
export const SESSION_HEADERS = ['pid', 'mood', 'order', 'variant', 'sus_adaptive', 'sus_default', 'sam_pre', 'sam_post_adaptive', 'sam_post_default', 'preference_text'];
export const EVENT_HEADERS = ['pid', 'variant', 'condition', 'set', 'task', 'phase', 'type', 'timestamp_ms', 'route', 'data_id', 'x', 'y', 'scroll_y', 'viewport_w', 'viewport_h', 'counted'];

export function tasksCsv() {
  return toCsv(TASK_HEADERS, getTasks() as unknown as Record<string, unknown>[]);
}
export function sessionsCsv() {
  const rows = Object.values(getSessions()).sort((a, b) => a.pid.localeCompare(b.pid, undefined, { numeric: true }));
  return toCsv(SESSION_HEADERS, rows as unknown as Record<string, unknown>[]);
}
export function eventsCsv() {
  flushEvents();
  return toCsv(EVENT_HEADERS, getEvents() as unknown as Record<string, unknown>[]);
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function susScore(items: number[]): number {
  // Standard SUS: odd items (1,3,5,7,9) contribute score-1, even items contribute 5-score; sum × 2.5.
  const sum = items.reduce((acc, v, i) => acc + (i % 2 === 0 ? v - 1 : 5 - v), 0);
  return sum * 2.5;
}
