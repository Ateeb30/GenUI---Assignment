import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryBySlug, flagship, honors, news } from '../../data/catalog';
import { ApplianceIcon, ArtBlock } from '../../components/Art';
import { Container } from '../../components/common';

const SLIDES = [
  { bg: 'linear-gradient(120deg,#0b4f9c,#3b8fd9)', kinds: ['fridge', 'washer'] as const },
  { bg: 'linear-gradient(120deg,#0e7490,#67c3d6)', kinds: ['ac', 'tv'] as const },
  { bg: 'linear-gradient(120deg,#334155,#8aa4c2)', kinds: ['kitchen', 'microwave'] as const },
];

/** Text-free, auto-rotating banner (like the live site). Slides are decorative, not links. */
function BannerCarousel() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((x) => (x + 1) % SLIDES.length), 5000);
    return () => window.clearInterval(id);
  }, [i]);
  return (
    <section id="hero" data-aoi="hero" className="relative h-[420px] overflow-hidden bg-slate-200">
      {SLIDES.map((s, idx) => (
        <div
          key={idx}
          data-id={`banner-slide-${idx + 1}`}
          className="absolute inset-0 flex items-center justify-center gap-24 transition-opacity duration-700"
          style={{ background: s.bg, opacity: idx === i ? 1 : 0 }}
          aria-hidden={idx !== i}
        >
          {s.kinds.map((k) => (
            <ApplianceIcon key={k} kind={k} stroke="rgba(255,255,255,0.9)" className="h-64 w-64" />
          ))}
        </div>
      ))}
      <div className="absolute bottom-5 left-0 right-0 flex justify-center gap-3">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            data-id={`banner-dot-${idx + 1}`}
            aria-label={`Slide ${idx + 1}`}
            onClick={() => setI(idx)}
            className="flex h-11 w-11 items-center justify-center"
          >
            <span className={`block h-1.5 w-8 rounded-full ${idx === i ? 'bg-white' : 'bg-white/45'}`} />
          </button>
        ))}
      </div>
    </section>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <h2 className="mb-6 text-center text-[28px] font-bold text-ink">{children}</h2>;
}

export function DefaultHome() {
  return (
    <>
      <BannerCarousel />
      <section id="content-grid" data-aoi="content-grid">
        <Container className="py-12">
          <SectionTitle>Flagship Products</SectionTitle>
          <div className="grid grid-cols-3 gap-6">
            {flagship.map((f) => {
              const c = categoryBySlug(f.slug)!;
              return (
                <Link key={f.slug} to={`/products/${f.slug}`} data-id={`flagship-${f.slug}`} className="focus-ring group block overflow-hidden rounded-lg bg-surface">
                  <ArtBlock kind={c.art} color={c.color} ratio="16 / 10" iconClass="h-1/2 w-1/2" />
                  <div className="px-5 py-4">
                    <div className="text-xl font-semibold text-ink group-hover:text-brand">{f.title}</div>
                    <div className="mt-1 text-sm text-muted">{f.subtitle}</div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-16">
            <SectionTitle>News</SectionTitle>
            <div className="grid grid-cols-5 gap-4">
              {news.map((n) => (
                <Link key={n.id} to={`/news/${n.id}`} data-id={`news-${n.id}`} className="focus-ring block rounded-lg border border-line p-4 hover:border-brand">
                  <div className="text-xs text-muted">{n.date}</div>
                  <div className="mt-2 text-sm font-semibold leading-snug text-ink">{n.title}</div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-16">
            <SectionTitle>Attentive Service</SectionTitle>
            <p className="mx-auto max-w-3xl text-center text-muted">
              Haier provides attentive, professional service across Pakistan: from installation to maintenance, our service team is ready to help
              you get the most out of your appliances.
            </p>
            {/* Two untitled image links, as on the live homepage. */}
            <div className="mt-6 grid grid-cols-2 gap-6">
              <Link to="/support" data-id="service-image-1" aria-label="Service" className="focus-ring block">
                <div className="flex h-[200px] items-center justify-center rounded-lg" style={{ background: 'linear-gradient(120deg,#cfe0f3,#eef4fb)' }}>
                  <svg viewBox="0 0 100 60" className="h-28" aria-hidden>
                    <circle cx="30" cy="22" r="10" fill="#7aa2cf" />
                    <rect x="16" y="34" width="28" height="22" rx="6" fill="#7aa2cf" />
                    <rect x="56" y="18" width="30" height="38" rx="4" fill="none" stroke="#7aa2cf" strokeWidth="3" />
                  </svg>
                </div>
              </Link>
              <Link to="/support/demo-videos" data-id="service-image-2" aria-label="Videos" className="focus-ring block">
                <div className="flex h-[200px] items-center justify-center rounded-lg" style={{ background: 'linear-gradient(120deg,#dde7ef,#f3f6f9)' }}>
                  <svg viewBox="0 0 100 60" className="h-28" aria-hidden>
                    <rect x="20" y="10" width="60" height="40" rx="5" fill="none" stroke="#8aa0b4" strokeWidth="3" />
                    <path d="M45 22l14 8-14 8z" fill="#8aa0b4" />
                  </svg>
                </div>
              </Link>
            </div>
          </div>

          <div className="mt-16">
            <SectionTitle>Haier&apos;s Honors</SectionTitle>
            <div className="grid grid-cols-3 gap-6 text-center">
              {honors.map((h) => (
                <div key={h.label} className="rounded-lg bg-surface py-8">
                  <div className="text-5xl font-extrabold text-brand">{h.value}</div>
                  <div className="mt-2 text-muted">{h.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
