import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { moodToVariant, variantLabel, type Mood } from '../../config/tasks';
import { adaptiveFirstFor, pidNumber, useRun } from '../../study/RunContext';
import { deleteParticipant, getSession, getTasks } from '../../study/storage';

/** Study screens use a fixed neutral style so they look the same whatever variant comes next. */
export function StudyShell({ children, width = 760 }: { children: ReactNode; width?: number }) {
  return (
    <div className="min-h-screen bg-slate-100 py-12 text-slate-800" style={{ fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div className="mx-auto rounded-2xl bg-white p-10 shadow-sm" style={{ width }}>
        {children}
      </div>
      <p className="mt-6 text-center text-xs text-slate-500">Research prototype for an IBA HCI study. Not affiliated with Haier.</p>
    </div>
  );
}

const btn = 'focus-ring inline-flex h-12 items-center justify-center rounded-lg px-6 font-semibold disabled:cursor-not-allowed disabled:opacity-40';
const primary = `${btn} bg-slate-800 text-white hover:bg-slate-700`;
const secondary = `${btn} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;

export function SamScale({ value, onChange, name }: { value: number | null; onChange: (v: number) => void; name: string }) {
  return (
    <fieldset>
      <legend className="font-semibold">How do you feel right now?</legend>
      <div className="mt-3 flex justify-between gap-1">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
          <label key={n} className={`flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-lg border ${value === n ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-300 hover:border-slate-500'}`}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} data-id={`${name}-${n}`} className="sr-only" />
            <span className="text-lg font-semibold">{n}</span>
          </label>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-sm text-slate-500">
        <span>1 = very negative</span>
        <span>5 = neutral</span>
        <span>9 = very positive</span>
      </div>
    </fieldset>
  );
}

// ---------------- /start?pid=P01 ----------------
const MOODS: { mood: Mood; desc: string }[] = [
  { mood: 'Frustrated', desc: 'Annoyed, stressed or impatient' },
  { mood: 'Neutral', desc: 'Calm, neither good nor bad' },
  { mood: 'Delighted', desc: 'Happy, curious or excited' },
];

export function StartPage() {
  const [params] = useSearchParams();
  const { run, startFullRun, endRun } = useRun();
  const navigate = useNavigate();
  const [pid, setPid] = useState(params.get('pid') ?? '');
  const [step, setStep] = useState<'researcher' | 'participant'>('researcher');
  const [mood, setMood] = useState<Mood | null>(null);
  const [sam, setSam] = useState<number | null>(null);
  const [, force] = useState(0);

  const cleanPid = pid.trim().toUpperCase();
  const hasData = !!cleanPid && (!!getSession(cleanPid) || getTasks().some((t) => t.pid === cleanPid));
  const activeRun = run && run.phase !== 'done' ? run : null;

  if (activeRun) {
    return (
      <StudyShell>
        <h1 className="text-2xl font-bold">A session is in progress</h1>
        <p className="mt-3 text-slate-600">
          Participant <b>{activeRun.pid}</b> is at step “{activeRun.phase}”.
        </p>
        <div className="mt-6 flex gap-3">
          <button type="button" className={primary} data-id="start-resume" onClick={() => navigate(activeRun.phase === 'tasks' ? '/' : `/study/${activeRun.phase}`)}>
            Resume
          </button>
          <button type="button" className={secondary} data-id="start-abandon" onClick={() => endRun()}>
            Abandon and start a new session
          </button>
        </div>
      </StudyShell>
    );
  }

  if (step === 'researcher') {
    const n = pidNumber(cleanPid);
    const adaptiveFirst = adaptiveFirstFor(cleanPid);
    return (
      <StudyShell>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Researcher</div>
        <h1 className="mt-1 text-2xl font-bold">New session</h1>
        <label className="mt-6 block font-semibold">
          Participant ID
          <input
            data-id="start-pid"
            value={pid}
            onChange={(e) => setPid(e.target.value)}
            placeholder="e.g. P01"
            className="focus-ring mt-2 block h-12 w-64 rounded-lg border border-slate-300 px-4 text-lg"
          />
        </label>
        {cleanPid && (
          <p className="mt-3 text-sm text-slate-600">
            {n === null ? 'No number found in this ID, so the adaptive UI comes first. ' : `${n} is ${n % 2 ? 'odd' : 'even'}: `}
            order = <b>{adaptiveFirst ? 'adaptive UI first (set A), then default UI (set B)' : 'default UI first (set A), then adaptive UI (set B)'}</b>.
          </p>
        )}
        {hasData && (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">
            Data for <b>{cleanPid}</b> already exists.
            <button
              type="button"
              data-id="start-delete-existing"
              className="ml-3 font-semibold text-amber-800 underline"
              onClick={() => {
                if (window.confirm(`Delete all saved data for ${cleanPid}?`)) {
                  deleteParticipant(cleanPid);
                  force((x) => x + 1);
                }
              }}
            >
              Delete it and start fresh
            </button>
          </div>
        )}
        <div className="mt-8">
          <button type="button" className={primary} data-id="start-continue" disabled={!cleanPid || hasData} onClick={() => setStep('participant')}>
            Continue to participant
          </button>
        </div>
      </StudyShell>
    );
  }

  return (
    <StudyShell>
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Before we start</div>
      <h1 className="mt-1 text-2xl font-bold">Which word best describes your mood right now?</h1>
      <div className="mt-5 grid grid-cols-3 gap-4">
        {MOODS.map((m) => (
          <button
            key={m.mood}
            type="button"
            data-id={`mood-${m.mood.toLowerCase()}`}
            aria-pressed={mood === m.mood}
            onClick={() => setMood(m.mood)}
            className={`focus-ring flex h-24 flex-col items-center justify-center rounded-xl border-2 ${mood === m.mood ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-200 hover:border-slate-400'}`}
          >
            <span className="text-lg font-semibold">{m.mood}</span>
            <span className={`text-sm ${mood === m.mood ? 'text-slate-200' : 'text-slate-500'}`}>{m.desc}</span>
          </button>
        ))}
      </div>
      <div className="mt-10">
        <SamScale name="sam-pre" value={sam} onChange={setSam} />
      </div>
      <div className="mt-10 flex items-center justify-between">
        <button type="button" className={secondary} data-id="start-back" onClick={() => setStep('researcher')}>
          Back
        </button>
        <button type="button" className={primary} data-id="start-begin" disabled={!mood || !sam} onClick={() => mood && sam && startFullRun(cleanPid, mood, sam)}>
          Begin
        </button>
      </div>
      {mood && <p className="mt-4 text-right text-xs text-slate-400">Adaptive version: {variantLabel[moodToVariant[mood]]}</p>}
    </StudyShell>
  );
}

// ---------------- /study/intro ----------------
export function IntroPage() {
  const { run, part, beginPart } = useRun();
  if (!run || !part) return <NoRun />;
  const duplicate = getTasks().some((t) => t.pid === run.pid && t.variant === part.variant && t.set === part.set);
  return (
    <StudyShell>
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {run.parts.length > 1 ? `Part ${run.partIndex + 1} of ${run.parts.length}` : 'Website tasks'}
      </div>
      <h1 className="mt-1 text-2xl font-bold">{run.partIndex === 0 ? 'You will now use a website' : 'Now a different version of the website'}</h1>
      <ul className="mt-5 list-disc space-y-2 pl-5 text-slate-700">
        <li>You will complete 4 short tasks on a version of the Haier Pakistan website.</li>
        <li>Each task appears in a small box at the bottom-right of the screen. Read it, then press <b>Start</b>.</li>
        <li>Use the website as you normally would. The task ends by itself when you reach the right page.</li>
        <li>If you can’t find it, press <b>Give up</b>. Each task has a 2-minute limit.</li>
        <li>We are testing the website, not you.</li>
      </ul>
      {duplicate && (
        <p className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
          Note for the researcher: {run.pid} already has task data for this condition. New rows will be added (delete old ones in /admin if needed).
        </p>
      )}
      <div className="mt-8">
        <button type="button" className={primary} data-id="intro-begin" onClick={beginPart}>
          Show the website
        </button>
      </div>
    </StudyShell>
  );
}

// ---------------- /study/questionnaire ----------------
export const SUS_ITEMS = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to be able to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.',
];
const SCALE = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];

export function QuestionnairePage() {
  const { run, submitQuestionnaire } = useRun();
  const [answers, setAnswers] = useState<(number | null)[]>(Array(10).fill(null));
  const [sam, setSam] = useState<number | null>(null);
  if (!run) return <NoRun />;
  const complete = answers.every((a) => a !== null) && sam !== null;
  return (
    <StudyShell width={980}>
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Questionnaire</div>
      <h1 className="mt-1 text-2xl font-bold">About the website you just used</h1>
      <p className="mt-2 text-slate-600">“The system” means the website you just used. Please answer every statement.</p>
      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="text-slate-500">
            <th className="w-[44%] pb-2 text-left font-medium" />
            {SCALE.map((s) => (
              <th key={s} className="w-[11%] pb-2 text-center font-medium">
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SUS_ITEMS.map((item, i) => (
            <tr key={i} className="border-t border-slate-200">
              <td className="py-3 pr-4">
                <span className="mr-2 text-slate-400">{i + 1}.</span>
                {item}
              </td>
              {SCALE.map((s, v) => (
                <td key={s} className="text-center">
                  <label className="inline-flex h-11 w-11 cursor-pointer items-center justify-center">
                    <input
                      type="radio"
                      name={`sus-${i}`}
                      data-id={`sus-${i + 1}-${v + 1}`}
                      checked={answers[i] === v + 1}
                      onChange={() => setAnswers((a) => a.map((x, j) => (j === i ? v + 1 : x)))}
                      className="h-5 w-5 accent-slate-800"
                      aria-label={`${item} ${s}`}
                    />
                  </label>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-10">
        <SamScale name="sam-post" value={sam} onChange={setSam} />
      </div>
      <div className="mt-10 flex items-center justify-end gap-4">
        {!complete && <span className="text-sm text-slate-500">Please answer all questions.</span>}
        <button type="button" className={primary} data-id="questionnaire-submit" disabled={!complete} onClick={() => complete && submitQuestionnaire(answers as number[], sam!)}>
          Continue
        </button>
      </div>
    </StudyShell>
  );
}

// ---------------- /study/preference ----------------
export function PreferencePage() {
  const { run, submitPreference } = useRun();
  const [text, setText] = useState('');
  if (!run) return <NoRun />;
  return (
    <StudyShell>
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Last question</div>
      <h1 className="mt-1 text-2xl font-bold">Which version did you prefer and why?</h1>
      <p className="mt-2 text-slate-600">You used two versions of the website: the first one and the second one.</p>
      <label htmlFor="pref" className="sr-only">
        Which version did you prefer and why?
      </label>
      <textarea id="pref" data-id="preference-text" value={text} onChange={(e) => setText(e.target.value)} rows={6} className="focus-ring mt-5 w-full rounded-lg border border-slate-300 p-4 text-base" />
      <div className="mt-6 flex justify-end">
        <button type="button" className={primary} data-id="preference-submit" disabled={!text.trim()} onClick={() => submitPreference(text.trim())}>
          Finish
        </button>
      </div>
    </StudyShell>
  );
}

// ---------------- /study/done ----------------
export function DonePage() {
  const { run, endRun } = useRun();
  const navigate = useNavigate();
  return (
    <StudyShell>
      <h1 className="text-3xl font-bold">Thank you!</h1>
      <p className="mt-3 text-slate-600">{run?.mode === 'single' ? 'This part of the study is complete.' : 'You have finished the study. Please let the researcher know.'}</p>
      <div className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500">
        Researcher:{' '}
        <button
          type="button"
          data-id="done-next"
          className="font-semibold text-slate-700 underline"
          onClick={() => {
            endRun();
            navigate('/start');
          }}
        >
          start the next participant
        </button>{' '}
        ·{' '}
        <Link to="/admin" className="font-semibold text-slate-700 underline">
          open the admin panel
        </Link>
      </div>
    </StudyShell>
  );
}

function NoRun() {
  return (
    <StudyShell>
      <h1 className="text-2xl font-bold">No active session</h1>
      <p className="mt-3 text-slate-600">
        Start from{' '}
        <Link to="/start" className="underline">
          /start
        </Link>
        .
      </p>
    </StudyShell>
  );
}
