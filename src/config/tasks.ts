export type Variant = 'default' | 'calm' | 'standard' | 'explore';
export type Condition = 'adaptive' | 'default';
export type TaskSet = 'A' | 'B';
export type TaskId = 'T1' | 'T2' | 'T3' | 'T4';
export type Mood = 'Frustrated' | 'Neutral' | 'Delighted';

export const VARIANTS: Variant[] = ['default', 'calm', 'standard', 'explore'];
export const isVariant = (v: unknown): v is Variant => typeof v === 'string' && (VARIANTS as string[]).includes(v);

export const moodToVariant: Record<Mood, Variant> = {
  Frustrated: 'calm',
  Neutral: 'standard',
  Delighted: 'explore',
};

export const variantLabel: Record<Variant, string> = {
  default: 'Default (Haier clone)',
  calm: 'Calm Focus',
  standard: 'Standard',
  explore: 'Explore',
};

export interface TaskDef {
  id: TaskId;
  label: string; // short label for the researcher
  prompt: string; // what the participant reads
  /** Target route: pathname plus optional required query parameters. */
  path: string;
  query?: Record<string, string>;
}

export const TASK_SETS: Record<TaskSet, TaskDef[]> = {
  A: [
    { id: 'T1', label: 'Air Conditioners category', prompt: 'Find the product page that lists Haier Air Conditioners.', path: '/products/air-conditioners' },
    { id: 'T2', label: 'Service Appointment form', prompt: 'Open the form for booking a service appointment.', path: '/support/service-appointment' },
    { id: 'T3', label: 'Nearest Dealers (Karachi)', prompt: 'Find the list of Haier dealers in Karachi.', path: '/buy/dealers', query: { city: 'karachi' } },
    { id: 'T4', label: 'Washing machine manual', prompt: 'Find the page where you can download a washing machine manual.', path: '/support/manuals/washing-machines' },
  ],
  B: [
    { id: 'T1', label: 'Refrigerators category', prompt: 'Find the product page that lists Haier Refrigerators.', path: '/products/refrigerators' },
    { id: 'T2', label: 'Warranty Declaration', prompt: 'Find the Warranty Declaration page.', path: '/support/warranty' },
    { id: 'T3', label: 'Shop Now (Haier Mall)', prompt: 'Go to the Haier Mall online shop.', path: '/buy/shop' },
    { id: 'T4', label: 'AC troubleshooting', prompt: 'Find troubleshooting help for an air conditioner.', path: '/support/troubleshooting/air-conditioners' },
  ],
};

export const TASK_TIME_LIMIT_S = 120;

export function matchesTarget(task: TaskDef, pathname: string, search: string): boolean {
  if (pathname !== task.path) return false;
  if (!task.query) return true;
  const params = new URLSearchParams(search);
  return Object.entries(task.query).every(([k, v]) => params.get(k) === v);
}
