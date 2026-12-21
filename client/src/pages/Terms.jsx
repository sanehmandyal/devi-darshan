import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';

const DEFAULT_TERMS = `These Terms and Conditions govern the use of the Devi Darshan Taxi Service website and taxi booking request forms.

Booking Requests & Confirmation
Submitting a booking form on this website sends a travel request to our team. A booking is NOT confirmed until a representative of Devi Darshan Taxi Service contacts you directly by phone or WhatsApp and confirms vehicle availability, pickup timing, and fare details.

Fares & Payments
Fares depend on the selected vehicle, route distance, waiting time, tolls, and travel dates, and are discussed transparently with you prior to confirmation.

Cancellations & Schedule Changes
If your travel plans change, please inform us as early as possible by calling +91 99539 36573 or messaging us on WhatsApp so we can adjust or cancel your request.

Local & Temple Travel Guidelines
For pilgrimage and mountain routes in Himachal Pradesh, travel times may vary due to hill traffic, weather, or temple darshan timings. Please verify local temple schedules before departure.`;

export default function Terms() {
  const { settings } = useSite();
  usePublicSeo('terms');
  const text = settings.legal?.termsAndConditions || DEFAULT_TERMS;
  const paragraphs = text.split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <PageHero
        title="Terms and Conditions"
        text={`Booking request terms for ${settings.business.name}, Amb, Himachal Pradesh.`}
        crumbs={[{ name: 'Terms & Conditions', path: '/terms-and-conditions' }]}
      />
      <section className="section">
        <div className="container-x max-w-3xl">
          <div className="prose-plain rounded-2xl border border-sand-dark/60 bg-white p-6 shadow-sm sm:p-8">
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-line">{p}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
