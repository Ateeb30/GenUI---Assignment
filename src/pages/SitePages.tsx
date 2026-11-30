import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  aboutContent,
  aboutItems,
  business,
  buyItems,
  categories,
  categoryBySlug,
  cities,
  dealersFor,
  household,
  manualsFor,
  news,
  products,
  supportItems,
  troubleshooting,
} from '../data/catalog';
import { search } from '../data/search';
import { ArtBlock, ApplianceIcon } from '../components/Art';
import { PageShell } from '../components/Layout';

const cardCls = 'focus-ring flex min-h-[56px] items-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 hover:border-brand';

function LinkGrid({ items, cols = 4 }: { items: { to: string; id: string; title: string; desc?: string; icon?: ReactNode }[]; cols?: number }) {
  return (
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {items.map((i) => (
        <Link key={i.id} to={i.to} data-id={i.id} className={cardCls}>
          {i.icon}
          <span>
            <span className="block font-semibold text-ink">{i.title}</span>
            {i.desc && <span className="block text-sm text-muted">{i.desc}</span>}
          </span>
        </Link>
      ))}
    </div>
  );
}

const catIcon = (slug: string) => {
  const c = categoryBySlug(slug)!;
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md" style={{ background: c.color }}>
      <ApplianceIcon kind={c.art} className="h-8 w-8" />
    </span>
  );
};

function CategoryPicker({ base, idPrefix }: { base: string; idPrefix: string }) {
  return (
    <>
      <h2 className="mb-3 text-lg font-semibold">Household</h2>
      <LinkGrid items={household.map((c) => ({ to: `${base}/${c.slug}`, id: `${idPrefix}-${c.slug}`, title: c.name, icon: catIcon(c.slug) }))} />
      <h2 className="mb-3 mt-8 text-lg font-semibold">Business</h2>
      <LinkGrid items={business.map((c) => ({ to: `${base}/${c.slug}`, id: `${idPrefix}-${c.slug}`, title: c.name, icon: catIcon(c.slug) }))} />
    </>
  );
}

function NotFoundBody() {
  return (
    <PageShell title="Page not found">
      <p className="text-muted">
        This page does not exist in the prototype.{' '}
        <Link to="/" data-id="notfound-home" className="text-brand underline">
          Back to the homepage
        </Link>
      </p>
    </PageShell>
  );
}

// ---------------- Products ----------------
export function ProductsHub() {
  return (
    <PageShell title="Products" subtitle="Household and business appliances" crumbs={[{ label: 'Products' }]}>
      <CategoryPicker base="/products" idPrefix="products-cat" />
    </PageShell>
  );
}

export function CategoryPage() {
  const { slug = '' } = useParams();
  const cat = categoryBySlug(slug);
  if (!cat) return <NotFoundBody />;
  const list = products[slug] ?? [];
  return (
    <PageShell title={cat.name} subtitle={`${list.length} products`} crumbs={[{ label: 'Products', to: '/products' }, { label: cat.name }]}>
      <div className="grid grid-cols-4 gap-5">
        {list.map((p) => (
          <article key={p.model} data-id={`product-${p.model}`} className="overflow-hidden rounded-lg border border-line bg-surface">
            <ArtBlock kind={cat.art} color={cat.color} ratio="4 / 3" iconClass="h-1/2 w-1/2" />
            <div className="p-4">
              <div className="text-xs text-muted">{p.model}</div>
              <h3 className="mt-1 font-semibold leading-snug text-ink">{p.title}</h3>
              <div className="mt-1 text-sm text-muted">{p.feature}</div>
              <div className="mt-3 font-semibold text-brand">{p.price}</div>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

// ---------------- Buy ----------------
export function BuyHub() {
  return (
    <PageShell title="Buy" crumbs={[{ label: 'Buy' }]}>
      <LinkGrid cols={2} items={buyItems.map((b) => ({ to: `/buy/${b.slug}`, id: `buy-item-${b.slug}`, title: b.name, desc: b.desc }))} />
    </PageShell>
  );
}

export function ShopPage() {
  const [added, setAdded] = useState<string | null>(null);
  const featured = categories.slice(0, 8).map((c) => ({ c, p: products[c.slug][0] }));
  return (
    <PageShell title="Haier Mall" subtitle="Official online store (mock page: no purchases are possible)" crumbs={[{ label: 'Buy', to: '/buy' }, { label: 'Shop Now' }]}>
      <div className="mb-6 flex h-[72px] items-center justify-between rounded-lg bg-brand px-6 text-white">
        <span className="text-lg font-semibold">Season sale: free delivery in major cities</span>
        <span className="text-sm opacity-90">{added ? `“${added}” added (demo only, nothing is ordered)` : 'Demo store'}</span>
      </div>
      <div className="grid grid-cols-4 gap-5">
        {featured.map(({ c, p }) => (
          <article key={p.model} className="overflow-hidden rounded-lg border border-line bg-surface">
            <ArtBlock kind={c.art} color={c.color} ratio="4 / 3" iconClass="h-1/2 w-1/2" />
            <div className="p-4">
              <h3 className="font-semibold leading-snug text-ink">{p.title}</h3>
              <div className="mt-1 font-semibold text-brand">{p.price}</div>
              <button type="button" data-id={`mall-add-${p.model}`} onClick={() => setAdded(p.title)} className="focus-ring mt-3 h-11 w-full rounded-md border border-brand font-semibold text-brand hover:bg-brand hover:text-white">
                Add to cart
              </button>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

export function DealersPage() {
  const [params, setParams] = useSearchParams();
  const city = params.get('city') ?? '';
  const cityName = cities.find((c) => c.slug === city)?.name;
  const list = city ? dealersFor(city) : [];
  return (
    <PageShell title="Nearest Dealers" subtitle="Choose your city to see authorised dealers" crumbs={[{ label: 'Buy', to: '/buy' }, { label: 'Nearest Dealers' }]}>
      <h2 className="mb-3 text-lg font-semibold">Select your city</h2>
      <div className="flex flex-wrap gap-3">
        {cities.map((c) => (
          <button
            key={c.slug}
            type="button"
            data-id={`city-${c.slug}`}
            aria-pressed={city === c.slug}
            onClick={() => setParams({ city: c.slug })}
            className={`focus-ring h-11 rounded-full border px-5 font-medium ${city === c.slug ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:border-brand'}`}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-8 min-h-[320px]">
        {cityName ? (
          <>
            <h2 className="mb-4 text-xl font-semibold">
              {list.length} dealers in {cityName}
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {list.map((d) => (
                <div key={d.address} className="rounded-lg border border-line bg-surface p-4">
                  <div className="font-semibold text-ink">{d.name}</div>
                  <div className="mt-1 text-sm text-muted">{d.address}</div>
                  <div className="mt-2 text-sm">{d.phone}</div>
                  <div className="text-xs text-muted">{d.hours}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="text-muted">No city selected yet.</p>
        )}
      </div>
    </PageShell>
  );
}

// ---------------- Service & Support ----------------
const supportCrumbs = (label: string, extra?: { label: string; to?: string }) =>
  extra ? [{ label: 'Service & Support', to: '/support' }, { label, to: extra.to }, { label: extra.label }] : [{ label: 'Service & Support', to: '/support' }, { label }];

export function SupportHub() {
  return (
    <PageShell title="Service & Support" subtitle="We are here to help" crumbs={[{ label: 'Service & Support' }]}>
      <LinkGrid cols={4} items={supportItems.map((s) => ({ to: `/support/${s.slug}`, id: `support-item-${s.slug}`, title: s.name, desc: s.desc }))} />
    </PageShell>
  );
}

export function DemoVideos() {
  return (
    <PageShell title="Demo Videos" subtitle="Video placeholders: no videos load in the prototype" crumbs={supportCrumbs('Demo Videos')}>
      <div className="grid grid-cols-3 gap-5">
        {categories.slice(0, 6).map((c) => (
          <div key={c.slug} className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="relative">
              <ArtBlock kind={c.art} color={c.color} ratio="16 / 9" iconClass="h-1/2 w-1/2" />
              <span className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-black/50 text-2xl text-white">▶</span>
            </div>
            <div className="p-4 font-semibold">How to use your {c.name.toLowerCase()}</div>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function TroubleshootingIndex() {
  return (
    <PageShell title="Troubleshooting" subtitle="Choose your product category" crumbs={supportCrumbs('Troubleshooting')}>
      <CategoryPicker base="/support/troubleshooting" idPrefix="trouble-cat" />
    </PageShell>
  );
}

export function TroubleshootingCategory() {
  const { slug = '' } = useParams();
  const cat = categoryBySlug(slug);
  if (!cat) return <NotFoundBody />;
  return (
    <PageShell title={`Troubleshooting – ${cat.name}`} subtitle="Common problems and quick fixes" crumbs={supportCrumbs('Troubleshooting', { label: cat.name, to: '/support/troubleshooting' })}>
      <div className="max-w-3xl space-y-3">
        {troubleshooting[slug].map((t, i) => (
          <details key={i} className="rounded-lg border border-line bg-surface">
            <summary data-id={`faq-${i + 1}`} className="flex min-h-[52px] cursor-pointer items-center px-4 font-semibold">
              {t.q}
            </summary>
            <p className="px-4 pb-4 text-muted">{t.a}</p>
          </details>
        ))}
      </div>
    </PageShell>
  );
}

export function ManualsIndex() {
  return (
    <PageShell title="Manual Download" subtitle="Choose your product category" crumbs={supportCrumbs('Manual Download')}>
      <CategoryPicker base="/support/manuals" idPrefix="manual-cat" />
    </PageShell>
  );
}

export function ManualsCategory() {
  const { slug = '' } = useParams();
  const cat = categoryBySlug(slug);
  if (!cat) return <NotFoundBody />;
  return (
    <PageShell title={`Manual Download – ${cat.name}`} subtitle="User manuals (dummy PDF files)" crumbs={supportCrumbs('Manual Download', { label: cat.name, to: '/support/manuals' })}>
      <div className="max-w-3xl divide-y divide-line rounded-lg border border-line bg-surface">
        {manualsFor(slug).map((m) => (
          <div key={m.model} className="flex min-h-[64px] items-center justify-between px-4">
            <div>
              <div className="font-semibold">{m.title}</div>
              <div className="text-sm text-muted">{m.model} · PDF</div>
            </div>
            <a href={m.file} download data-id={`manual-download-${m.model}`} className="focus-ring inline-flex h-11 items-center rounded-md bg-brand px-5 font-semibold text-white hover:bg-brandDark">
              Download
            </a>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export function HaismartPage() {
  return (
    <PageShell title="Haismart App" subtitle="Control your Haier smart appliances from your phone" crumbs={supportCrumbs('Haismart App')}>
      <div className="flex max-w-3xl gap-8">
        <div className="flex h-[260px] w-[150px] shrink-0 items-center justify-center rounded-3xl border-4 border-ink/70 bg-surface text-sm text-muted">App preview</div>
        <ul className="list-disc space-y-2 pl-5 text-muted">
          <li>Switch your AC on before you get home.</li>
          <li>Get maintenance reminders and error alerts.</li>
          <li>Book service directly from the app.</li>
          <li>Available for Android and iOS (store links are disabled in the prototype).</li>
        </ul>
      </div>
    </PageShell>
  );
}

/**
 * Demo forms: nothing is submitted, stored or logged. Submitting clears the form and shows a
 * confirmation screen. Fields are uncontrolled and their values are never read.
 */
function DemoForm({ id, fields, submitLabel }: { id: string; fields: { name: string; label: string; type?: string; options?: string[] }[]; submitLabel: string }) {
  const [done, setDone] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    setDone(true);
  };
  if (done)
    return (
      <div className="max-w-2xl rounded-lg border border-line bg-surface p-8" role="status">
        <div className="text-2xl font-semibold text-ink">Thank you</div>
        <p className="mt-2 text-muted">This is a research prototype: nothing was sent or saved.</p>
        <button type="button" data-id={`${id}-again`} onClick={() => setDone(false)} className="focus-ring mt-5 h-11 rounded-md border border-line px-5 font-semibold hover:border-brand">
          Back to the form
        </button>
      </div>
    );
  return (
    <form onSubmit={onSubmit} autoComplete="off" className="max-w-2xl rounded-lg border border-line bg-surface p-6">
      <p className="mb-5 rounded-md bg-page px-4 py-3 text-sm text-muted">Please do not enter real personal details. This demo form does not send or store anything.</p>
      <div className="grid grid-cols-2 gap-4">
        {fields.map((f) => (
          <label key={f.name} className="block text-sm font-medium text-ink">
            {f.label}
            {f.options ? (
              <select name={f.name} data-id={`${id}-${f.name}`} className="focus-ring mt-1 h-11 w-full rounded-md border border-line bg-surface px-3">
                {f.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input name={f.name} type={f.type ?? 'text'} data-id={`${id}-${f.name}`} className="focus-ring mt-1 h-11 w-full rounded-md border border-line bg-surface px-3" />
            )}
          </label>
        ))}
      </div>
      <button type="submit" data-id={`${id}-submit`} className="focus-ring mt-6 h-12 rounded-md bg-brand px-8 font-semibold text-white hover:bg-brandDark">
        {submitLabel}
      </button>
    </form>
  );
}

const catOptions = categories.map((c) => c.name);
const cityOptions = cities.map((c) => c.name);

export function ServiceAppointment() {
  return (
    <PageShell title="Service Appointment" subtitle="Book a technician visit" crumbs={supportCrumbs('Service Appointment')}>
      <DemoForm
        id="appointment"
        submitLabel="Book appointment"
        fields={[
          { name: 'category', label: 'Product category', options: catOptions },
          { name: 'issue', label: 'Service type', options: ['Repair', 'Installation', 'Maintenance', 'Uninstallation'] },
          { name: 'city', label: 'City', options: cityOptions },
          { name: 'date', label: 'Preferred date', type: 'date' },
          { name: 'name', label: 'Name' },
          { name: 'phone', label: 'Mobile number', type: 'tel' },
        ]}
      />
    </PageShell>
  );
}

export function WarrantyPage() {
  return (
    <PageShell title="Warranty Declaration" subtitle="Warranty terms and declaration form" crumbs={supportCrumbs('Warranty Declaration')}>
      <div className="mb-6 max-w-3xl space-y-2 text-muted">
        <p>Placeholder text. Haier products come with a manufacturer warranty. Compressor and motor warranty periods depend on the product category.</p>
        <p>Keep your purchase invoice and warranty card. The warranty does not cover damage from misuse, voltage fluctuation or unauthorised repair.</p>
      </div>
      <DemoForm
        id="warranty"
        submitLabel="Submit declaration"
        fields={[
          { name: 'category', label: 'Product category', options: catOptions },
          { name: 'serial', label: 'Serial number' },
          { name: 'purchase', label: 'Purchase date', type: 'date' },
          { name: 'dealer', label: 'Dealer name' },
        ]}
      />
    </PageShell>
  );
}

export function RegistrationPage() {
  return (
    <PageShell title="Product Registration" subtitle="Register your Haier product" crumbs={supportCrumbs('Product Registration')}>
      <DemoForm
        id="registration"
        submitLabel="Register product"
        fields={[
          { name: 'category', label: 'Product category', options: catOptions },
          { name: 'model', label: 'Model number' },
          { name: 'serial', label: 'Serial number' },
          { name: 'purchase', label: 'Purchase date', type: 'date' },
          { name: 'city', label: 'City', options: cityOptions },
          { name: 'name', label: 'Name' },
        ]}
      />
    </PageShell>
  );
}

// ---------------- About ----------------
export function AboutHub() {
  return (
    <PageShell title="About Haier" crumbs={[{ label: 'About Haier' }]}>
      <LinkGrid cols={4} items={aboutItems.map((a) => ({ to: `/about/${a.slug}`, id: `about-item-${a.slug}`, title: a.name, desc: a.desc }))} />
    </PageShell>
  );
}

export function AboutPage() {
  const { slug = '' } = useParams();
  const c = aboutContent[slug];
  if (!c) return <NotFoundBody />;
  return (
    <PageShell title={c.title} crumbs={[{ label: 'About Haier', to: '/about' }, { label: c.title }]}>
      <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-muted">
        {c.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </PageShell>
  );
}

// ---------------- News / Search / 404 ----------------
export function NewsPage() {
  const { id = '' } = useParams();
  const n = news.find((x) => x.id === id);
  if (!n) return <NotFoundBody />;
  return (
    <PageShell title={n.title} subtitle={n.date} crumbs={[{ label: 'News' }]}>
      <p className="max-w-3xl text-lg leading-relaxed text-muted">{n.body}</p>
    </PageShell>
  );
}

export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const results = search(q, 20);
  return (
    <PageShell title={`Search results for “${q}”`} subtitle={`${results.length} results`} crumbs={[{ label: 'Search' }]}>
      {results.length ? (
        <div className="max-w-3xl divide-y divide-line rounded-lg border border-line bg-surface">
          {results.map((r) => (
            <Link key={r.id} to={r.to} data-id={`search-result-${r.id}`} className="focus-ring flex min-h-[56px] items-center justify-between px-4 hover:text-brand">
              <span className="font-medium">{r.title}</span>
              <span className="text-sm text-muted">{r.kind}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-muted">No results. Try words like “manual”, “AC”, “warranty” or “dealer”.</p>
      )}
    </PageShell>
  );
}

export const NotFound = NotFoundBody;
