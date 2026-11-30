import { aboutItems, categories, cities, supportItems } from './catalog';

export interface SearchEntry {
  id: string; // used for data-id: search-result-<id>
  title: string;
  kind: string;
  to: string;
  keywords: string[];
}

const synonyms: Record<string, string[]> = {
  refrigerators: ['fridge', 'refrigerator', 'cooling'],
  freezers: ['freezer', 'deep'],
  'washing-machines': ['washing', 'washer', 'machine', 'laundry', 'wm'],
  'air-conditioners': ['ac', 'air', 'conditioner', 'aircon', 'cooling', 'inverter'],
  'led-tv': ['tv', 'television', 'led', 'screen'],
  'small-appliances': ['small', 'kettle', 'iron', 'blender'],
  'kitchen-appliances': ['kitchen', 'hob', 'hood', 'oven'],
  'microwave-ovens': ['microwave', 'oven'],
  'commercial-ac': ['commercial', 'business', 'ac', 'air', 'conditioner'],
  laptops: ['laptop', 'computer', 'notebook', 'business'],
};

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

const entries: SearchEntry[] = [];
for (const c of categories) {
  const base = [...words(c.name), ...(synonyms[c.slug] ?? [])];
  entries.push({ id: `cat-${c.slug}`, title: c.name, kind: 'Products', to: `/products/${c.slug}`, keywords: [...base, 'products', 'product', 'category'] });
  entries.push({ id: `troubleshooting-${c.slug}`, title: `Troubleshooting – ${c.name}`, kind: 'Support', to: `/support/troubleshooting/${c.slug}`, keywords: [...base, 'troubleshooting', 'problem', 'fix', 'repair', 'help', 'error', 'faq'] });
  entries.push({ id: `manuals-${c.slug}`, title: `Manual Download – ${c.name}`, kind: 'Support', to: `/support/manuals/${c.slug}`, keywords: [...base, 'manual', 'manuals', 'download', 'guide', 'pdf', 'instructions'] });
}
const supportExtra: Record<string, string[]> = {
  'service-appointment': ['service', 'appointment', 'book', 'booking', 'technician', 'repair', 'visit'],
  warranty: ['warranty', 'declaration', 'guarantee', 'claim'],
  'product-registration': ['register', 'registration', 'product'],
  'demo-videos': ['demo', 'video', 'videos', 'how'],
  haismart: ['haismart', 'app', 'smart', 'wifi'],
  troubleshooting: ['troubleshooting', 'problem', 'fix', 'help'],
  manuals: ['manual', 'manuals', 'download', 'guide', 'pdf'],
};
for (const s of supportItems) {
  entries.push({ id: `support-${s.slug}`, title: s.name, kind: 'Service & Support', to: `/support/${s.slug}`, keywords: [...words(s.name), ...(supportExtra[s.slug] ?? []), 'support'] });
}
entries.push({ id: 'buy-shop', title: 'Shop Now – Haier Mall', kind: 'Buy', to: '/buy/shop', keywords: ['shop', 'buy', 'mall', 'haier', 'online', 'store', 'purchase', 'order'] });
entries.push({ id: 'buy-dealers', title: 'Nearest Dealers', kind: 'Buy', to: '/buy/dealers', keywords: ['dealer', 'dealers', 'nearest', 'store', 'shop', 'buy', 'where', 'location'] });
for (const city of cities) {
  entries.push({ id: `dealers-${city.slug}`, title: `Nearest Dealers – ${city.name}`, kind: 'Buy', to: `/buy/dealers?city=${city.slug}`, keywords: [city.slug, 'dealer', 'dealers', 'nearest', 'store', 'where'] });
}
for (const a of aboutItems) {
  entries.push({ id: `about-${a.slug}`, title: a.name, kind: 'About Haier', to: `/about/${a.slug}`, keywords: [...words(a.name), 'about', 'company'] });
}

/** Every query word must prefix-match some keyword (or title word). Ranked by how specific the match is. */
export function search(query: string, limit = 8): SearchEntry[] {
  const q = words(query);
  if (q.length === 0) return [];
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of entries) {
    const pool = new Set([...e.keywords, ...words(e.title)]);
    let ok = true;
    let score = 0;
    for (const w of q) {
      let best = 0;
      for (const k of pool) {
        if (k === w) best = Math.max(best, 3);
        else if (k.startsWith(w) && w.length >= 2) best = Math.max(best, 2);
      }
      if (!best) {
        ok = false;
        break;
      }
      score += best;
    }
    if (ok) scored.push({ e, score: score - pool.size * 0.01 });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.e);
}
