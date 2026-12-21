import { Phone, MessageCircle, CalendarCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { telHref, waLink } from '../utils/contact';

export default function FloatingContact() {
  const { settings } = useSite();
  return (
    <>
      {settings.contact.whatsappEnabled && (
        <a
          href={waLink(settings)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#1f7a4d] text-white shadow-lg transition hover:scale-105 hover:bg-[#186540] md:bottom-6 md:right-6"
        >
          <MessageCircle size={26} aria-hidden="true" />
        </a>
      )}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-sand-dark bg-cream-50/95 backdrop-blur md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <a href={telHref(settings.contact.phone)} className="flex min-h-14 items-center justify-center gap-2 font-semibold text-forest-800">
          <Phone size={18} aria-hidden="true" /> Call Now
        </a>
        <Link to="/book-taxi" className="flex min-h-14 items-center justify-center gap-2 bg-forest-700 font-semibold text-cream-50">
          <CalendarCheck size={18} aria-hidden="true" /> Book Taxi
        </Link>
      </div>
    </>
  );
}
