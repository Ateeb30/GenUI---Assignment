import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { categoryBySlug, news, type ArtKind } from '../../data/catalog';
import { ApplianceIcon } from '../../components/Art';
import { Container } from '../../components/common';

function Tile({ to, id, className = '', bg, children }: { to: string; id: string; className?: string; bg: string; children: ReactNode }) {
  return (
    <Link to={to} data-id={id} className={`focus-ring group relative block overflow-hidden rounded-2xl p-6 transition-transform hover:-translate-y-0.5 ${className}`} style={{ background: bg }}>
      {children}
    </Link>
  );
}

function CatTile({ slug, className, bg, dark = false, big = false }: { slug: string; className?: string; bg: string; dark?: boolean; big?: boolean }) {
  const c = categoryBySlug(slug)!;
  return (
    <Tile to={`/products/${slug}`} id={`tile-${slug}`} className={className} bg={bg}>
      <div className={`text-xs font-bold uppercase tracking-wider ${dark ? 'text-white/80' : 'text-muted'}`}>Category</div>
      <div className={`mt-1 font-bold ${big ? 'text-4xl' : 'text-xl'} ${dark ? 'text-white' : 'text-ink'}`}>{c.name}</div>
      <ApplianceIcon kind={c.art as ArtKind} stroke={dark ? 'rgba(255,255,255,0.9)' : '#334155'} className={`absolute bottom-3 right-3 ${big ? 'h-48 w-48' : 'h-20 w-20'}`} />
    </Tile>
  );
}

/** Explore (Bento Box): a grid of differently sized tiles for categories, offers, news and service. */
export function ExploreHome() {
  return (
    <>
      <section id="hero" data-aoi="hero">
        <Container className="pt-6">
          <div className="grid h-[376px] grid-cols-4 grid-rows-2 gap-4">
            <CatTile slug="refrigerators" big dark className="col-span-2 row-span-2" bg="linear-gradient(135deg,#0b5cb8,#4aa3ec)" />
            <CatTile slug="air-conditioners" bg="#dff1fb" />
            <Tile to="/buy/shop" id="tile-mall" bg="linear-gradient(135deg,#ff7a45,#ffb067)">
              <div className="text-xs font-bold uppercase tracking-wider text-white/85">Offer</div>
              <div className="mt-1 text-xl font-bold text-white">Haier Mall</div>
              <div className="mt-1 text-sm text-white/90">Up to 20% off this season</div>
              <span className="absolute bottom-5 left-6 inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-semibold text-[#c2410c]">Shop Now →</span>
            </Tile>
            <CatTile slug="washing-machines" bg="#e9e7f8" />
            <Tile to="/support/service-appointment" id="tile-service" bg="linear-gradient(135deg,#0f766e,#34b3a5)">
              <div className="text-xs font-bold uppercase tracking-wider text-white/85">Service</div>
              <div className="mt-1 text-xl font-bold text-white">Book a Service</div>
              <div className="mt-1 text-sm text-white/90">A technician at your door</div>
            </Tile>
          </div>
        </Container>
      </section>

      <section id="content-grid" data-aoi="content-grid">
        <Container className="py-4">
          <div className="grid auto-rows-[168px] grid-cols-4 gap-4">
            <Tile to="/buy/dealers" id="tile-dealers" bg="#fff3e8">
              <div className="text-xs font-bold uppercase tracking-wider text-muted">Buy</div>
              <div className="mt-1 text-xl font-bold text-ink">Find a Dealer</div>
              <div className="mt-1 text-sm text-muted">Stores in 9 cities</div>
            </Tile>
            <div className="col-span-2 row-span-2 rounded-2xl bg-surface p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-muted">News</div>
              <ul className="mt-2 divide-y divide-line">
                {news.slice(0, 5).map((n) => (
                  <li key={n.id}>
                    <Link to={`/news/${n.id}`} data-id={`news-${n.id}`} className="focus-ring flex min-h-[52px] items-center justify-between gap-4 hover:text-brand">
                      <span className="text-[15px] font-medium leading-snug">{n.title}</span>
                      <span className="shrink-0 text-xs text-muted">{n.date}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <CatTile slug="led-tv" bg="#e7eaf0" />
            <CatTile slug="kitchen-appliances" bg="#f6e9e4" />
            <Tile to="/support/haismart" id="tile-haismart" bg="linear-gradient(135deg,#6d28d9,#a78bfa)">
              <div className="text-xs font-bold uppercase tracking-wider text-white/85">Smart home</div>
              <div className="mt-1 text-xl font-bold text-white">Haismart App</div>
              <div className="mt-1 text-sm text-white/90">Control appliances from your phone</div>
            </Tile>
            <CatTile slug="freezers" bg="#e2f2f3" />
            <CatTile slug="microwave-ovens" bg="#efece2" />
            <CatTile slug="small-appliances" bg="#f7ede2" />
            <CatTile slug="laptops" bg="#e9e7f1" />
          </div>
        </Container>
      </section>
    </>
  );
}
