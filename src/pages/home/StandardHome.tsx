import { useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryBySlug, honors, household, business, news } from '../../data/catalog';
import { ApplianceIcon } from '../../components/Art';
import { Container } from '../../components/common';

const SLIDES = [
  { slug: 'refrigerators', tag: 'Refrigerators', title: 'Precision Cooling System, Smart Control', text: 'Keep food fresh for longer with inverter cooling.', cta: 'Explore Refrigerators', bg: '#e4eef8' },
  { slug: 'washing-machines', tag: 'Washing Machines', title: 'Dual Drum, Double Efficiency', text: 'Two drums, two washes, one machine.', cta: 'Explore Washing Machines', bg: '#e8e8f6' },
  { slug: 'air-conditioners', tag: 'Air Conditioners', title: 'Smart Clean Expert', text: 'Self-cleaning inverter ACs built for Pakistani summers.', cta: 'Explore Air Conditioners', bg: '#e1f0f8' },
];

/** Labelled carousel: manual controls only (no auto-rotation). */
function LabelledCarousel() {
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  const cat = categoryBySlug(s.slug)!;
  return (
    <section id="hero" data-aoi="hero" className="bg-page">
      <Container className="pt-6">
        <div className="relative flex h-[340px] items-center overflow-hidden rounded-xl px-14" style={{ background: s.bg }}>
          <div className="w-[52%]">
            <span className="inline-block rounded bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">{s.tag}</span>
            <h1 className="mt-4 text-[38px] font-bold leading-tight text-ink">{s.title}</h1>
            <p className="mt-3 text-lg text-muted">{s.text}</p>
            <Link to={`/products/${s.slug}`} data-id={`hero-cta-${i + 1}`} className="focus-ring mt-6 inline-flex h-12 items-center rounded-md bg-brand px-6 font-semibold text-white hover:bg-brandDark">
              {s.cta} →
            </Link>
          </div>
          <div className="flex flex-1 justify-center">
            <ApplianceIcon kind={cat.art} className="h-60 w-60" stroke="rgb(var(--brand-dark))" />
          </div>
          <div className="absolute bottom-4 right-6 flex items-center gap-2">
            <button type="button" data-id="hero-prev" aria-label="Previous slide" onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)} className="focus-ring h-11 w-11 rounded-full bg-white/80 text-lg text-ink hover:bg-white">
              ‹
            </button>
            {SLIDES.map((sl, idx) => (
              <button
                key={sl.slug}
                type="button"
                data-id={`hero-dot-${idx + 1}`}
                data-state={idx === i ? 'on' : 'off'}
                onClick={() => setI(idx)}
                className={`focus-ring h-11 rounded-full px-4 text-sm font-semibold ${idx === i ? 'bg-brand text-white' : 'bg-white/70 text-ink hover:bg-white'}`}
              >
                {sl.tag}
              </button>
            ))}
            <button type="button" data-id="hero-next" aria-label="Next slide" onClick={() => setI((i + 1) % SLIDES.length)} className="focus-ring h-11 w-11 rounded-full bg-white/80 text-lg text-ink hover:bg-white">
              ›
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Standard (F-Type): left-aligned headings and rows that are easy to scan top-left to right. */
export function StandardHome() {
  return (
    <>
      <LabelledCarousel />
      <section id="content-grid" data-aoi="content-grid">
        <Container className="py-10">
          <h2 className="text-2xl font-bold text-ink">Shop by category</h2>
          <p className="mt-1 text-muted">Household and business products</p>
          <div className="mt-5 grid grid-cols-5 gap-3">
            {[...household, ...business].map((c) => (
              <Link key={c.slug} to={`/products/${c.slug}`} data-id={`home-cat-${c.slug}`} className="focus-ring flex h-[64px] items-center gap-3 rounded-lg border border-line bg-surface px-3 hover:border-brand">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md" style={{ background: c.color }}>
                  <ApplianceIcon kind={c.art} className="h-8 w-8" />
                </span>
                <span className="text-sm font-semibold leading-tight text-ink">{c.name}</span>
              </Link>
            ))}
          </div>

          <h2 className="mt-12 text-2xl font-bold text-ink">Latest news</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {news.map((n) => (
              <li key={n.id}>
                <Link to={`/news/${n.id}`} data-id={`news-${n.id}`} className="focus-ring flex min-h-[52px] items-center gap-6 px-1 hover:text-brand">
                  <span className="w-28 shrink-0 text-sm text-muted">{n.date}</span>
                  <span className="font-medium">{n.title}</span>
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="mt-12 text-2xl font-bold text-ink">Haier&apos;s Honors</h2>
          <div className="mt-4 flex gap-12">
            {honors.map((h) => (
              <div key={h.label}>
                <span className="text-3xl font-extrabold text-brand">{h.value}</span>
                <span className="ml-2 text-muted">{h.label}</span>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
