import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isVariant, type Mood } from '../config/tasks';
import { useRun } from './RunContext';

let pageSearchHandled = false;
const MOODS: Mood[] = ['Frustrated', 'Neutral', 'Delighted'];

/**
 * Reads ?variant=…&pid=…&set=A|B(&mood=…&sam=…) from either the hash route (#/?variant=calm)
 * or the normal query string (?variant=calm#/). variant alone = free browsing in that variant;
 * with pid + set it starts a single-condition run (one RealEye stimulus per condition).
 */
export function UrlParams() {
  const location = useLocation();
  const navigate = useNavigate();
  const { run, setBrowseVariant, startSingleRun } = useRun();

  useEffect(() => {
    const params = new URLSearchParams();
    if (!pageSearchHandled) {
      pageSearchHandled = true;
      new URLSearchParams(window.location.search).forEach((v, k) => params.set(k, v));
    }
    new URLSearchParams(location.search).forEach((v, k) => params.set(k, v));

    const variant = params.get('variant');
    if (!isVariant(variant)) return;
    const pid = params.get('pid')?.trim().toUpperCase();
    const set = params.get('set')?.toUpperCase();
    if (pid && (set === 'A' || set === 'B')) {
      const moodParam = params.get('mood');
      const mood = MOODS.find((m) => m.toLowerCase() === moodParam?.toLowerCase()) ?? null;
      const samN = Number(params.get('sam'));
      const sam = Number.isInteger(samN) && samN >= 1 && samN <= 9 ? samN : null;
      if (startSingleRun(pid, variant, set, mood, sam)) navigate('/study/intro', { replace: true });
    } else if (!run || run.phase === 'done') {
      setBrowseVariant(variant);
    }
  }, [location.search]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
