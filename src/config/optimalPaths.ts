import type { TaskId, TaskSet, Variant } from './tasks';

/**
 * Optimal (minimum-click) path for every variant × task, starting from that variant's homepage.
 * A string step is a click on the element with that data-id. A { type } step is typing into the
 * focused field (typing is not a click). min_clicks = number of click steps.
 *
 * All menus open on CLICK (not hover) so click counts are deterministic.
 * The paths are replayed automatically by tests/paths.spec.ts, and tests/bfs.spec.ts does a
 * breadth-first search over every clickable element to confirm that no shorter click path exists.
 */
export type Step = string | { type: string };

export interface PathDef {
  steps: Step[];
  /** Plain-language description for the README / admin page. */
  note: string;
}

export const OPTIMAL_PATHS: Record<Variant, Record<TaskSet, Record<TaskId, PathDef>>> = {
  default: {
    A: {
      T1: { steps: ['flagship-air-conditioners'], note: 'Flagship Products tile "Air Conditioners"' },
      T2: { steps: ['service-image-1', 'support-item-service-appointment'], note: 'Attentive Service image 1 → Service Appointment (menu route: Service & Support → Online Service → Service Appointment = 3)' },
      T3: { steps: ['nav-buy', 'menu-buy-dealers', 'city-karachi'], note: 'Buy → Nearest Dealers → Karachi' },
      T4: { steps: ['service-image-1', 'support-item-manuals', 'manual-cat-washing-machines'], note: 'Attentive Service image 1 → Manual Download → Washing Machines (menu route = 4)' },
    },
    B: {
      T1: { steps: ['flagship-refrigerators'], note: 'Flagship Products tile "Refrigerators"' },
      T2: { steps: ['service-image-1', 'support-item-warranty'], note: 'Attentive Service image 1 → Warranty Declaration (menu route = 3)' },
      T3: { steps: ['nav-buy', 'menu-buy-shop'], note: 'Buy → Shop Now' },
      T4: { steps: ['service-image-1', 'support-item-troubleshooting', 'trouble-cat-air-conditioners'], note: 'Attentive Service image 1 → Troubleshooting → Air Conditioners (menu route = 4)' },
    },
  },
  calm: {
    A: {
      T1: { steps: ['calm-cat-air-conditioners'], note: 'Browse products → Air Conditioners' },
      T2: { steps: ['task-btn-service-appointment'], note: 'Task button "Service Appointment"' },
      T3: { steps: ['task-btn-dealers', 'city-karachi'], note: 'Task button "Nearest Dealers" → Karachi' },
      T4: { steps: ['task-btn-manuals', 'manual-cat-washing-machines'], note: 'Task button "Manuals" → Washing Machines' },
    },
    B: {
      T1: { steps: ['calm-cat-refrigerators'], note: 'Browse products → Refrigerators' },
      T2: { steps: ['quick-warranty'], note: 'Direct link "Warranty"' },
      T3: { steps: ['quick-shop'], note: 'Direct link "Shop Now"' },
      T4: {
        steps: ['search-input', { type: 'ac troubleshooting' }, 'search-suggestion-troubleshooting-air-conditioners'],
        note: 'Click search, type "ac troubleshooting", pick the suggestion (menu route: Support → Troubleshooting → Air Conditioners = 3)',
      },
    },
  },
  standard: {
    A: {
      T1: { steps: ['home-cat-air-conditioners'], note: 'Shop by category → Air Conditioners' },
      T2: { steps: ['nav-support', 'menu-support-service-appointment'], note: 'Service & Support ▾ → Service Appointment' },
      T3: { steps: ['nav-buy', 'menu-buy-dealers', 'city-karachi'], note: 'Buy ▾ → Nearest Dealers → Karachi' },
      T4: { steps: ['nav-support', 'menu-support-manuals', 'manual-cat-washing-machines'], note: 'Service & Support ▾ → Manual Download → Washing Machines' },
    },
    B: {
      T1: { steps: ['hero-cta-1'], note: 'Carousel slide 1 link "Explore Refrigerators" (or Shop by category)' },
      T2: { steps: ['nav-support', 'menu-support-warranty'], note: 'Service & Support ▾ → Warranty Declaration' },
      T3: { steps: ['nav-buy', 'menu-buy-shop'], note: 'Buy ▾ → Shop Now' },
      T4: { steps: ['nav-support', 'menu-support-troubleshooting', 'trouble-cat-air-conditioners'], note: 'Service & Support ▾ → Troubleshooting → Air Conditioners' },
    },
  },
  explore: {
    A: {
      T1: { steps: ['tile-air-conditioners'], note: 'Bento tile "Air Conditioners"' },
      T2: { steps: ['tile-service'], note: 'Bento tile "Book a Service"' },
      T3: { steps: ['tile-dealers', 'city-karachi'], note: 'Bento tile "Find a Dealer" → Karachi' },
      T4: { steps: ['nav-support', 'menu-support-manuals', 'manual-cat-washing-machines'], note: 'Mega menu Service & Support → Manual Download → Washing Machines' },
    },
    B: {
      T1: { steps: ['tile-refrigerators'], note: 'Bento tile "Refrigerators"' },
      T2: { steps: ['nav-support', 'menu-support-warranty'], note: 'Mega menu Service & Support → Warranty Declaration' },
      T3: { steps: ['tile-mall'], note: 'Bento offer tile "Haier Mall – Shop Now"' },
      T4: { steps: ['nav-support', 'menu-support-troubleshooting', 'trouble-cat-air-conditioners'], note: 'Mega menu Service & Support → Troubleshooting → Air Conditioners' },
    },
  },
};

export const clickSteps = (p: PathDef) => p.steps.filter((s): s is string => typeof s === 'string');
export const minClicks = (variant: Variant, set: TaskSet, task: TaskId) => clickSteps(OPTIMAL_PATHS[variant][set][task]).length;
