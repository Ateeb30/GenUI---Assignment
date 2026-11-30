import type { ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useRun } from '../study/RunContext';
import { Container, Footer } from './common';
import { CalmHeader, DefaultHeader, ExploreHeader, StandardHeader } from './Headers';

export function SiteLayout() {
  const { variant, run } = useRun();
  const { pathname } = useLocation();
  const calmHome = variant === 'calm' && pathname === '/';
  const Header = { default: DefaultHeader, calm: CalmHeader, standard: StandardHeader, explore: ExploreHeader }[variant];
  const inTasks = run?.phase === 'tasks';
  return (
    <div className="min-h-screen bg-page" style={{ paddingBottom: inTasks ? 200 : 0 }}>
      {!calmHome && <Header />}
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export interface Crumb {
  label: string;
  to?: string;
}

/** Inner page: title band (AOI "hero") + content (AOI "content-grid"). Heights are fixed so nothing shifts. */
export function PageShell({ title, subtitle, crumbs = [], children }: { title: string; subtitle?: string; crumbs?: Crumb[]; children: ReactNode }) {
  return (
    <>
      <section id="hero" data-aoi="hero" className="border-b border-line bg-surface">
        <Container className="flex h-[148px] flex-col justify-center">
          <nav aria-label="Breadcrumb" className="flex h-6 items-center gap-1 text-sm text-muted">
            <Link to="/" data-id="crumb-home" className="hover:text-brand">
              Home
            </Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <span aria-hidden>/</span>
                {c.to ? (
                  <Link to={c.to} data-id={`crumb-${c.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="hover:text-brand">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-ink">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
          <h1 className="mt-2 text-3xl font-bold text-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
        </Container>
      </section>
      <section id="content-grid" data-aoi="content-grid">
        <Container className="py-8">{children}</Container>
      </section>
    </>
  );
}
