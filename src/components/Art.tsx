import type { ArtKind } from '../data/catalog';

/** Simple line-art appliance illustrations (placeholders, no real product imagery). */
export function ApplianceIcon({ kind, className = '', stroke = '#334155' }: { kind: ArtKind; className?: string; stroke?: string }) {
  const s = { fill: 'none', stroke, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const shapes: Record<ArtKind, JSX.Element> = {
    fridge: (
      <g {...s}>
        <rect x="30" y="8" width="40" height="84" rx="4" />
        <line x1="30" y1="38" x2="70" y2="38" />
        <line x1="62" y1="18" x2="62" y2="30" />
        <line x1="62" y1="46" x2="62" y2="62" />
      </g>
    ),
    freezer: (
      <g {...s}>
        <rect x="14" y="36" width="72" height="48" rx="4" />
        <rect x="14" y="26" width="72" height="10" rx="3" />
        <line x1="42" y1="31" x2="58" y2="31" />
        <path d="M50 48v22M41 53l18 12M59 53L41 65" />
      </g>
    ),
    washer: (
      <g {...s}>
        <rect x="22" y="10" width="56" height="80" rx="5" />
        <line x1="22" y1="26" x2="78" y2="26" />
        <circle cx="50" cy="56" r="20" />
        <circle cx="50" cy="56" r="12" />
        <circle cx="32" cy="18" r="2.5" />
        <line x1="56" y1="18" x2="70" y2="18" />
      </g>
    ),
    ac: (
      <g {...s}>
        <rect x="10" y="30" width="80" height="30" rx="8" />
        <line x1="18" y1="50" x2="82" y2="50" />
        <path d="M30 68c0 6 4 6 4 12M50 68c0 6 4 6 4 12M70 68c0 6 4 6 4 12" />
        <circle cx="78" cy="40" r="2" />
      </g>
    ),
    tv: (
      <g {...s}>
        <rect x="10" y="18" width="80" height="50" rx="3" />
        <line x1="40" y1="80" x2="60" y2="80" />
        <line x1="50" y1="68" x2="50" y2="80" />
      </g>
    ),
    small: (
      <g {...s}>
        <path d="M30 34h34v44a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" />
        <path d="M64 44h6a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-6" />
        <path d="M34 34l4-12h18l4 12" />
        <line x1="42" y1="16" x2="52" y2="16" />
      </g>
    ),
    kitchen: (
      <g {...s}>
        <rect x="16" y="40" width="68" height="46" rx="4" />
        <rect x="26" y="52" width="48" height="26" rx="2" />
        <circle cx="30" cy="32" r="7" />
        <circle cx="50" cy="32" r="7" />
        <circle cx="70" cy="32" r="7" />
      </g>
    ),
    microwave: (
      <g {...s}>
        <rect x="10" y="24" width="80" height="52" rx="5" />
        <rect x="18" y="32" width="50" height="36" rx="3" />
        <circle cx="80" cy="38" r="3" />
        <circle cx="80" cy="50" r="3" />
        <line x1="76" y1="62" x2="84" y2="62" />
      </g>
    ),
    'commercial-ac': (
      <g {...s}>
        <rect x="14" y="14" width="72" height="72" rx="6" />
        <rect x="28" y="28" width="44" height="44" rx="4" />
        <path d="M14 22h72M14 78h72M22 14v72M78 14v72" />
        <circle cx="50" cy="50" r="8" />
      </g>
    ),
    laptop: (
      <g {...s}>
        <rect x="22" y="22" width="56" height="38" rx="3" />
        <path d="M12 72h76l-6-12H18z" />
        <line x1="44" y1="66" x2="56" y2="66" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {shapes[kind]}
    </svg>
  );
}

/** Placeholder "image": a solid colour block with an illustration, at a fixed aspect ratio so nothing shifts. */
export function ArtBlock({ kind, color, ratio = '4 / 3', className = '', iconClass = 'h-2/3 w-2/3' }: { kind: ArtKind; color: string; ratio?: string; className?: string; iconClass?: string }) {
  return (
    <div className={`flex items-center justify-center overflow-hidden ${className}`} style={{ background: color, aspectRatio: ratio }}>
      <ApplianceIcon kind={kind} className={iconClass} />
    </div>
  );
}
