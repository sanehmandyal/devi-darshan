import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MessageCircle, ChevronRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import Logo from './Logo';
import { BookButton, CallButton, WhatsAppButton } from './ContactButtons';
import { telHref, waLink } from '../utils/contact';

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/cars', label: 'Cars' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const { settings, pages } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const solid = scrolled || open;
  const customNav = (pages || []).filter((p) => p.showInNav).map((p) => ({ to: `/p/${p.slug}`, label: p.navLabel || p.title }));
  const baseNav = settings.navigation?.items?.length
    ? settings.navigation.items.filter((n) => n.visible !== false).map((n) => ({ to: n.path, label: n.label }))
    : NAV;
  const navItems = [...baseNav, ...customNav];

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const linkCls = ({ isActive }) =>
    `rounded-md px-3 py-2 text-[0.95rem] font-semibold transition ${isActive ? (solid ? 'text-forest-700 underline decoration-gold decoration-2 underline-offset-8' : 'text-cream underline decoration-gold decoration-2 underline-offset-8') : solid ? 'text-charcoal hover:text-forest-700' : 'text-cream/90 hover:text-cream'}`;

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition duration-300 ${solid ? 'bg-cream-50/95 shadow-sm backdrop-blur' : 'bg-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-gold focus:px-4 focus:py-2">Skip to content</a>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-4">
        <Link to="/" aria-label={`${settings.business.name} home`}><Logo business={settings.business} light={!solid} /></Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navItems.map((n) => <NavLink key={n.to} to={n.to} end={n.to === '/'} className={linkCls}>{n.label}</NavLink>)}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a href={telHref(settings.contact.phone)} className={`flex items-center gap-2 px-2 text-sm font-semibold ${solid ? 'text-forest-800' : 'text-cream'}`}>
            <Phone size={16} aria-hidden="true" /> {settings.contact.phoneDisplay}
          </a>
          {settings.contact.whatsappEnabled && (
            <a
              href={waLink(settings)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="btn btn-whatsapp btn-sm !px-3"
              title="Message on WhatsApp"
            >
              <MessageCircle size={16} aria-hidden="true" /> <span className="hidden xl:inline">WhatsApp</span>
            </a>
          )}
          <BookButton label={settings.home?.ctaBookLabel || 'Book Taxi'} className="btn btn-gold btn-sm" />
        </div>

        <button
          type="button"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-200 active:scale-95 lg:hidden ${
            solid
              ? 'border-sand-dark bg-white text-forest-800 shadow-sm hover:border-gold hover:bg-cream'
              : 'border-cream/35 bg-forest-900/45 text-cream backdrop-blur-sm hover:border-gold hover:bg-forest-900/70'
          }`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      </header>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[4.5rem] z-40 overflow-y-auto border-t border-sand-dark/60 bg-cream-50 lg:hidden">
          <div className="container-x flex min-h-full flex-col justify-between py-5">
            <nav className="flex flex-col gap-1.5" aria-label="Mobile">
              {navItems.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-lg font-semibold transition ${
                      isActive
                        ? 'bg-forest-700 text-cream-50 shadow-sm'
                        : 'text-forest-900 hover:bg-sand/60'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{n.label}</span>
                      <ChevronRight size={18} className={isActive ? 'text-gold-light' : 'text-gold-dark'} aria-hidden="true" />
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 grid gap-3 rounded-2xl border border-sand-dark/60 bg-white p-4 shadow-sm">
              <BookButton label={settings.home?.ctaBookLabel || 'Book Taxi'} className="btn btn-gold" />
              <CallButton className="btn btn-outline" showNumber />
              <WhatsAppButton />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
