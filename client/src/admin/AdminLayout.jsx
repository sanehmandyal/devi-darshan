import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarCheck, MessageSquare, Car, Truck, MapPinned, HelpCircle, FileText, Image as ImageIcon, Layers, Quote, Users, Settings, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useSeo } from '../hooks/useSeo';
import { LogoMark } from '../components/Logo';
import { Loading } from '../components/States';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/services', label: 'Services', icon: Car },
  { to: '/admin/vehicles', label: 'Cars & Fleet', icon: Truck },
  { to: '/admin/destinations', label: 'Destinations', icon: MapPinned },
  { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { to: '/admin/pages', label: 'Page Builder', icon: Layers },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { to: '/admin/testimonials', label: 'Testimonials', icon: Quote },
  { to: '/admin/content', label: 'Website Content', icon: FileText },
  { to: '/admin/users', label: 'Admin Users', icon: Users },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, checking, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useSeo({ pageKey: 'admin', title: 'Admin | Devi Darshan Taxi Service', description: 'Admin dashboard', noindex: true });
  useEffect(() => setOpen(false), [pathname]);

  if (checking) return <Loading label="Checking session..." />;
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: pathname }} />;

  const nav = (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {LINKS.map((l) => (
        <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-md px-3 text-[0.95rem] font-semibold transition ${isActive ? 'bg-forest-700 text-cream' : 'text-charcoal hover:bg-sand'}`}>
          <l.icon size={18} aria-hidden="true" /> {l.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r border-sand-dark/60 bg-cream-50 p-4 lg:flex lg:flex-col">
        <div className="mb-6 flex items-center gap-3 px-2"><LogoMark className="h-9 w-9" /><span className="font-display text-lg font-semibold">Admin</span></div>
        {nav}
        <div className="mt-auto space-y-2 border-t border-sand-dark/60 pt-4 text-sm">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-2 py-1 text-forest-700 hover:underline"><ExternalLink size={15} /> View website</a>
          <p className="truncate px-2 text-charcoal-soft">{admin.email}</p>
          <button type="button" className="btn btn-outline btn-sm w-full" onClick={async () => { await logout(); navigate('/admin/login'); }}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-sand-dark/60 bg-cream-50 px-4 lg:hidden">
          <span className="flex items-center gap-2 font-display text-lg font-semibold"><LogoMark className="h-8 w-8" /> Admin</span>
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="rounded-md p-2" onClick={() => setOpen((o) => !o)}>{open ? <X /> : <Menu />}</button>
        </header>
        {open && (
          <div className="fixed inset-x-0 bottom-0 top-14 z-20 overflow-y-auto bg-cream-50 p-4 lg:hidden">
            {nav}
            <div className="mt-6 space-y-2 border-t border-sand-dark/60 pt-4">
              <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm w-full"><ExternalLink size={16} /> View website</a>
              <button type="button" className="btn btn-primary btn-sm w-full" onClick={async () => { await logout(); navigate('/admin/login'); }}><LogOut size={16} /> Sign out</button>
            </div>
          </div>
        )}
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
