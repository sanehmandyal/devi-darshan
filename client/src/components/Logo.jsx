export function LogoMark({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1f4d3a" />
      <path d="M6 46 22 24l8 10 8-14 20 26z" fill="#e8dcc3" />
      <path d="M22 24l4 5-4 3-4-3z" fill="#f8f3e6" />
      <circle cx="46" cy="16" r="5" fill="#c9a45c" />
    </svg>
  );
}

export default function Logo({ business, light = false }) {
  return (
    <span className="flex items-center gap-3">
      {business?.logoUrl ? <img src={business.logoUrl} alt="" className="h-10 w-10 rounded-md object-contain" /> : <LogoMark />}
      <span className="leading-tight">
        <span className={`block font-display text-lg font-semibold sm:text-xl ${light ? 'text-cream' : 'text-forest-800'}`}>{business?.name}</span>
        <span lang="hi" className={`block font-deva text-[0.8rem] font-semibold ${light ? 'text-gold-light' : 'text-gold-dark'}`}>{business?.hindiName}</span>
      </span>
    </span>
  );
}
