import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { search } from '../data/search';

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <Link to="/" data-id="logo" className={`focus-ring inline-flex h-11 items-center text-[28px] font-extrabold tracking-tight text-brand ${className}`}>
      Haier
    </Link>
  );
}

/** One open menu at a time; closes on outside click, Escape and route change. Menus open on click only. */
export function useMenu<T extends string>() {
  const [open, setOpen] = useState<T | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();
  useEffect(() => setOpen(null), [location.pathname, location.search]);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return { open, toggle: (k: T) => setOpen((cur) => (cur === k ? null : k)), close: () => setOpen(null), ref };
}

export function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`ml-1 h-4 w-4 ${open ? 'rotate-180' : ''}`} aria-hidden>
      <path d="M5 7l5 6 5-6" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function SearchIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Search with live suggestions (calm variant). Enter opens the results page. There is no submit
 * button in the form, so pressing Enter never produces a synthetic click.
 */
export function SearchBox({ size = 'large' }: { size?: 'large' | 'compact' }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const wrap = useRef<HTMLDivElement>(null);
  const results = q.trim().length >= 2 ? search(q, 7) : [];

  useEffect(() => {
    setOpen(false);
    setQ('');
  }, [location.pathname, location.search]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  const large = size === 'large';
  return (
    <div ref={wrap} className={`relative ${large ? 'w-[680px]' : 'w-[300px]'}`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <label htmlFor={`search-${size}`} className="sr-only">
          Search products and support
        </label>
        <div className={`flex items-center rounded-full border border-line bg-surface ${large ? 'h-16 px-6' : 'h-11 px-4'}`}>
          <SearchIcon className={large ? 'h-6 w-6 text-muted' : 'h-5 w-5 text-muted'} />
          <input
            id={`search-${size}`}
            data-id="search-input"
            type="text"
            autoComplete="off"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={large ? 'Search products, manuals, dealers, service…' : 'Search'}
            className={`ml-3 h-full w-full bg-transparent text-ink outline-none placeholder:text-muted ${large ? 'text-xl' : 'text-sm'}`}
          />
        </div>
      </form>
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-surface py-2 shadow-lg" role="listbox">
          {results.map((r) => (
            <li key={r.id}>
              <Link
                to={r.to}
                data-id={`search-suggestion-${r.id}`}
                className="focus-ring flex min-h-[48px] items-center justify-between px-6 text-left text-ink hover:bg-page"
              >
                <span className={large ? 'text-lg' : 'text-sm'}>{r.title}</span>
                <span className="text-xs text-muted">{r.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto flex max-w-site items-center justify-between px-6 py-8 text-sm text-muted">
        <div>
          <div className="text-lg font-extrabold text-brand">Haier</div>
          <div className="mt-1">© 2026 Haier Pakistan (prototype copy)</div>
        </div>
        <div className="text-right">
          <div>Privacy Policy · Terms of Use · Contact Us</div>
          <div className="mt-1 text-xs" data-id="footer-disclaimer">
            Research prototype for an IBA HCI study. Not affiliated with Haier.
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-site px-6 ${className}`}>{children}</div>;
}
