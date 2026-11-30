import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { aboutItems, business, buyItems, categories, household, supportItems, type Category } from '../data/catalog';
import { ApplianceIcon, ArtBlock } from './Art';
import { Chevron, Container, SearchBox, useMenu, Wordmark } from './common';

type MenuKey = 'products' | 'buy' | 'support' | 'about';
const MENUS: { key: MenuKey; label: string }[] = [
  { key: 'products', label: 'Products' },
  { key: 'buy', label: 'Buy' },
  { key: 'support', label: 'Service & Support' },
  { key: 'about', label: 'About Haier' },
];

const supportBySlug = (slug: string) => supportItems.find((s) => s.slug === slug)!;
const supportTo = (slug: string) => `/support/${slug}`;

function MenuBar({ panel, triggerClass, barClass = '' }: { panel: (k: MenuKey) => ReactNode; triggerClass: (open: boolean) => string; barClass?: string }) {
  const menu = useMenu<MenuKey>();
  return (
    <header id="nav" data-aoi="nav" className={`relative z-30 border-b border-line bg-surface ${barClass}`}>
      <div ref={menu.ref}>
        <Container className="flex h-[72px] items-center gap-10">
          <Wordmark />
          <nav aria-label="Main" className="flex h-full items-center gap-2">
            {MENUS.map((m) => (
              <button
                key={m.key}
                type="button"
                data-id={`nav-${m.key}`}
                aria-expanded={menu.open === m.key}
                aria-haspopup="true"
                onClick={() => menu.toggle(m.key)}
                className={`focus-ring flex h-12 items-center rounded-md px-4 text-[15px] font-semibold ${triggerClass(menu.open === m.key)}`}
              >
                {m.label}
                <Chevron open={menu.open === m.key} />
              </button>
            ))}
          </nav>
        </Container>
        {menu.open && (
          <div className="absolute left-0 right-0 top-full border-b border-line bg-surface shadow-lg">
            <Container className="py-6">{panel(menu.open)}</Container>
          </div>
        )}
      </div>
    </header>
  );
}

const itemCls = 'focus-ring flex min-h-[44px] items-center rounded-md px-3 text-[15px] text-ink hover:bg-page hover:text-brand';

// ---------------- DEFAULT: faithful structure, nested Service & Support ----------------
function DefaultProductsPanel() {
  const [tab, setTab] = useState<'household' | 'business'>('household');
  const list = tab === 'household' ? household : business;
  return (
    <div className="flex gap-8">
      <div className="w-48 border-r border-line pr-4">
        {(['household', 'business'] as const).map((t) => (
          <button
            key={t}
            type="button"
            data-id={`menu-tab-${t}`}
            data-state={tab === t ? 'on' : 'off'}
            onClick={() => setTab(t)}
            className={`focus-ring flex h-11 w-full items-center rounded-md px-3 text-left text-[15px] font-semibold ${tab === t ? 'bg-page text-brand' : 'text-ink hover:bg-page'}`}
          >
            {t === 'household' ? 'Household' : 'Business'}
          </button>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-4 gap-2">
        {list.map((c) => (
          <Link key={c.slug} to={`/products/${c.slug}`} data-id={`menu-cat-${c.slug}`} className={itemCls}>
            <ApplianceIcon kind={c.art} className="mr-2 h-7 w-7" />
            {c.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

const SUPPORT_GROUPS = [
  { key: 'online', label: 'Online Service', items: ['service-appointment', 'warranty', 'product-registration'] },
  { key: 'self', label: 'Self Service', items: ['troubleshooting', 'manuals', 'demo-videos', 'haismart'] },
];
function DefaultSupportPanel() {
  const [group, setGroup] = useState<string | null>(null);
  const g = SUPPORT_GROUPS.find((x) => x.key === group);
  return (
    <div className="flex gap-8">
      <div className="w-56 border-r border-line pr-4">
        {SUPPORT_GROUPS.map((x) => (
          <button
            key={x.key}
            type="button"
            data-id={`menu-support-group-${x.key}`}
            aria-expanded={group === x.key}
            onClick={() => setGroup(group === x.key ? null : x.key)}
            className={`focus-ring flex h-11 w-full items-center justify-between rounded-md px-3 text-left text-[15px] font-semibold ${group === x.key ? 'bg-page text-brand' : 'text-ink hover:bg-page'}`}
          >
            {x.label}
            <span aria-hidden>›</span>
          </button>
        ))}
      </div>
      <div className="flex-1">
        {g ? (
          <div className="grid grid-cols-3 gap-2">
            {g.items.map((slug) => (
              <Link key={slug} to={supportTo(slug)} data-id={`menu-support-${slug}`} className={itemCls}>
                {supportBySlug(slug).name}
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex h-11 items-center text-sm text-muted">Haier service: attentive, professional, nationwide.</div>
        )}
      </div>
    </div>
  );
}

function SimpleList({ items }: { items: { to: string; id: string; name: string }[] }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {items.map((i) => (
        <Link key={i.id} to={i.to} data-id={i.id} className={itemCls}>
          {i.name}
        </Link>
      ))}
    </div>
  );
}
const buyList = buyItems.map((b) => ({ to: `/buy/${b.slug}`, id: `menu-buy-${b.slug}`, name: b.name }));
const aboutList = aboutItems.map((a) => ({ to: `/about/${a.slug}`, id: `menu-about-${a.slug}`, name: a.name }));

export function DefaultHeader() {
  return (
    <MenuBar
      triggerClass={(open) => (open ? 'text-brand' : 'text-ink hover:text-brand')}
      panel={(k) =>
        k === 'products' ? <DefaultProductsPanel /> : k === 'support' ? <DefaultSupportPanel /> : <SimpleList items={k === 'buy' ? buyList : aboutList} />
      }
    />
  );
}

// ---------------- STANDARD: labelled dropdowns, everything visible, no nesting ----------------
function LabelledItem({ to, id, name, desc }: { to: string; id: string; name: string; desc: string }) {
  return (
    <Link to={to} data-id={id} className="focus-ring block min-h-[56px] rounded-md px-3 py-2 hover:bg-page">
      <div className="text-[15px] font-semibold text-ink">{name}</div>
      <div className="text-xs text-muted">{desc}</div>
    </Link>
  );
}
function GroupHeading({ children }: { children: ReactNode }) {
  return <div className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-muted">{children}</div>;
}

export function StandardHeader() {
  return (
    <MenuBar
      triggerClass={(open) => (open ? 'bg-brand text-white' : 'text-ink hover:bg-page')}
      panel={(k) => {
        if (k === 'products')
          return (
            <div className="grid grid-cols-[3fr_1fr] gap-8">
              <div>
                <GroupHeading>Household</GroupHeading>
                <div className="grid grid-cols-4 gap-1">
                  {household.map((c) => (
                    <Link key={c.slug} to={`/products/${c.slug}`} data-id={`menu-cat-${c.slug}`} className={itemCls}>
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <GroupHeading>Business</GroupHeading>
                {business.map((c) => (
                  <Link key={c.slug} to={`/products/${c.slug}`} data-id={`menu-cat-${c.slug}`} className={itemCls}>
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          );
        if (k === 'support')
          return (
            <>
              <GroupHeading>Service &amp; Support</GroupHeading>
              <div className="grid grid-cols-4 gap-1">
                {supportItems.map((s) => (
                  <LabelledItem key={s.slug} to={supportTo(s.slug)} id={`menu-support-${s.slug}`} name={s.name} desc={s.desc} />
                ))}
              </div>
            </>
          );
        const items = k === 'buy' ? buyItems.map((b) => ({ ...b, to: `/buy/${b.slug}`, id: `menu-buy-${b.slug}` })) : aboutItems.map((a) => ({ ...a, to: `/about/${a.slug}`, id: `menu-about-${a.slug}` }));
        return (
          <>
            <GroupHeading>{k === 'buy' ? 'Buy' : 'About Haier'}</GroupHeading>
            <div className="grid grid-cols-4 gap-1">
              {items.map((i) => (
                <LabelledItem key={i.id} to={i.to} id={i.id} name={i.name} desc={i.desc} />
              ))}
            </div>
          </>
        );
      }}
    />
  );
}

// ---------------- EXPLORE: mega menu with category images ----------------
function MegaCard({ to, id, title, desc, cat }: { to: string; id: string; title: string; desc?: string; cat?: Category }) {
  return (
    <Link to={to} data-id={id} className="focus-ring group block overflow-hidden rounded-xl border border-line bg-surface hover:border-brand">
      {cat && <ArtBlock kind={cat.art} color={cat.color} ratio="16 / 9" iconClass="h-3/4 w-3/4" />}
      <div className="px-3 py-2">
        <div className="text-sm font-semibold text-ink group-hover:text-brand">{title}</div>
        {desc && <div className="text-xs text-muted">{desc}</div>}
      </div>
    </Link>
  );
}

export function ExploreHeader() {
  return (
    <MenuBar
      barClass="shadow-sm"
      triggerClass={(open) => (open ? 'bg-accent text-white' : 'text-ink hover:bg-page')}
      panel={(k) => {
        if (k === 'products')
          return (
            <div className="grid grid-cols-5 gap-3">
              {categories.map((c) => (
                <MegaCard key={c.slug} to={`/products/${c.slug}`} id={`menu-cat-${c.slug}`} title={c.name} cat={c} />
              ))}
            </div>
          );
        if (k === 'buy')
          return (
            <div className="grid grid-cols-4 gap-3">
              {buyItems.map((b, i) => (
                <MegaCard key={b.slug} to={`/buy/${b.slug}`} id={`menu-buy-${b.slug}`} title={b.name} desc={b.desc} cat={categories[i === 0 ? 4 : 3]} />
              ))}
            </div>
          );
        if (k === 'support')
          return (
            <div className="grid grid-cols-7 gap-3">
              {supportItems.map((s) => (
                <Link key={s.slug} to={supportTo(s.slug)} data-id={`menu-support-${s.slug}`} className="focus-ring flex min-h-[96px] flex-col justify-between rounded-xl border border-line bg-page p-3 hover:border-brand">
                  <span className="text-sm font-semibold text-ink">{s.name}</span>
                  <span className="text-xs text-muted">{s.desc}</span>
                </Link>
              ))}
            </div>
          );
        return (
          <div className="grid grid-cols-4 gap-3">
            {aboutItems.map((a) => (
              <Link key={a.slug} to={`/about/${a.slug}`} data-id={`menu-about-${a.slug}`} className="focus-ring flex min-h-[80px] flex-col justify-between rounded-xl border border-line bg-page p-3 hover:border-brand">
                <span className="text-sm font-semibold text-ink">{a.name}</span>
                <span className="text-xs text-muted">{a.desc}</span>
              </Link>
            ))}
          </div>
        );
      }}
    />
  );
}

// ---------------- CALM: search + 5 direct links ----------------
export const CALM_LINKS = [
  { id: 'quick-products', label: 'Products', to: '/products' },
  { id: 'quick-shop', label: 'Shop Now', to: '/buy/shop' },
  { id: 'quick-warranty', label: 'Warranty', to: '/support/warranty' },
  { id: 'quick-support', label: 'Support', to: '/support' },
  { id: 'quick-about', label: 'About Haier', to: '/about' },
];

export function CalmQuickLinks({ size = 'large' }: { size?: 'large' | 'compact' }) {
  return (
    <nav aria-label="Main" className={`flex items-center ${size === 'large' ? 'gap-3' : 'gap-1'}`}>
      {CALM_LINKS.map((l) => (
        <Link
          key={l.id}
          to={l.to}
          data-id={l.id}
          className={`focus-ring flex h-11 items-center rounded-full text-ink hover:bg-surface ${size === 'large' ? 'border border-line px-5 text-base' : 'px-3 text-sm'}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/** Calm header for inner pages (the calm homepage renders its own large search block). */
export function CalmHeader() {
  return (
    <header id="nav" data-aoi="nav" className="relative z-30 border-b border-line bg-page">
      <Container className="flex h-[72px] items-center justify-between">
        <Wordmark />
        <div className="flex items-center gap-4">
          <CalmQuickLinks size="compact" />
          <SearchBox size="compact" />
        </div>
      </Container>
    </header>
  );
}
