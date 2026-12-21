import { useState } from 'react';

export function LogoMark({ className = 'h-11 w-11', src = '/images/logo.jpg' }) {
  const [failed, setFailed] = useState(false);
  if (!failed && src) {
    return (
      <img
        src={src}
        alt="Devi Darshan Taxi Service logo"
        onError={() => setFailed(true)}
        className={`${className} rounded-xl border border-gold/40 bg-cream-50 object-cover shadow-sm`}
      />
    );
  }
  return (
    <img
      src="/images/logo.svg"
      alt="Devi Darshan Taxi Service logo"
      className={`${className} rounded-xl object-contain shadow-sm`}
    />
  );
}

export default function Logo({ business, light = false }) {
  const logoSrc = business?.logoUrl || '/images/logo.jpg';
  return (
    <span className="flex items-center gap-3">
      <LogoMark src={logoSrc} className="h-11 w-14 sm:h-12 sm:w-16" />
      <span className="leading-tight">
        <span className={`block font-display text-lg font-semibold sm:text-xl ${light ? 'text-cream' : 'text-forest-800'}`}>{business?.name}</span>
        <span lang="hi" className={`block font-deva text-[0.8rem] font-semibold ${light ? 'text-gold-light' : 'text-gold-dark'}`}>{business?.hindiName}</span>
      </span>
    </span>
  );
}
