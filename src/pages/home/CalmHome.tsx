import { Link } from 'react-router-dom';
import { categories } from '../../data/catalog';
import { Container, SearchBox, Wordmark } from '../../components/common';
import { CalmQuickLinks } from '../../components/Headers';

const TASKS = [
  { id: 'task-btn-service-appointment', to: '/support/service-appointment', title: 'Service Appointment', desc: 'Book a technician visit', icon: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z' },
  { id: 'task-btn-dealers', to: '/buy/dealers', title: 'Nearest Dealers', desc: 'Find a store in your city', icon: 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z' },
  { id: 'task-btn-manuals', to: '/support/manuals', title: 'Manuals', desc: 'Download a user manual', icon: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8' },
];

/** Calm Focus (Focused & Spotlight): muted, spacious, no carousel, no news, no motion. */
export function CalmHome() {
  return (
    <>
      <section id="nav" data-aoi="nav" className="relative z-30">
        <Container className="pt-5">
          <Wordmark />
        </Container>
        <div className="mx-auto flex max-w-site flex-col items-center px-6 pb-10 pt-6">
          <h1 className="text-[34px] font-semibold text-ink">How can we help you today?</h1>
          <div className="mt-7">
            <SearchBox size="large" />
          </div>
          <div className="mt-6">
            <CalmQuickLinks />
          </div>
        </div>
      </section>

      <section id="hero" data-aoi="hero">
        <Container className="grid grid-cols-3 gap-8 py-4">
          {TASKS.map((t) => (
            <Link
              key={t.id}
              to={t.to}
              data-id={t.id}
              className="focus-ring flex h-[150px] items-center gap-6 rounded-3xl border border-line bg-surface px-8 hover:border-brand"
            >
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-page">
                <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden>
                  <path d={t.icon} fill="none" stroke="rgb(var(--brand))" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
              </span>
              <span>
                <span className="block text-2xl font-semibold text-ink">{t.title}</span>
                <span className="mt-1 block text-muted">{t.desc}</span>
              </span>
            </Link>
          ))}
        </Container>
      </section>

      <section id="content-grid" data-aoi="content-grid">
        <Container className="pb-8 pt-14">
          <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-muted">Browse products</h2>
          <div className="mx-auto mt-5 flex max-w-5xl flex-wrap justify-center gap-3">
            {categories.map((c) => (
              <Link key={c.slug} to={`/products/${c.slug}`} data-id={`calm-cat-${c.slug}`} className="focus-ring flex h-11 items-center rounded-full bg-surface px-5 text-ink hover:text-brand">
                {c.name}
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
