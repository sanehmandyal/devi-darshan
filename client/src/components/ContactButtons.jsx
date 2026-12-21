import { Phone, MessageCircle, CalendarCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { telHref, waLink } from '../utils/contact';

export function CallButton({ className = 'btn btn-outline', label = 'Call Now', showNumber = false }) {
  const { settings } = useSite();
  return (
    <a href={telHref(settings.contact.phone)} className={className} aria-label={`Call ${settings.contact.phoneDisplay}`}>
      <Phone size={18} aria-hidden="true" /> {showNumber ? settings.contact.phoneDisplay : label}
    </a>
  );
}

export function WhatsAppButton({ className = 'btn btn-whatsapp', label = 'WhatsApp Us', text }) {
  const { settings } = useSite();
  if (!settings.contact.whatsappEnabled) return null;
  return (
    <a href={waLink(settings, text)} target="_blank" rel="noopener noreferrer" className={className}>
      <MessageCircle size={18} aria-hidden="true" /> {label}
    </a>
  );
}

export function BookButton({ className = 'btn btn-gold', label = 'Book Your Taxi', to = '/book-taxi' }) {
  return (
    <Link to={to} className={className}>
      <CalendarCheck size={18} aria-hidden="true" /> {label}
    </Link>
  );
}
