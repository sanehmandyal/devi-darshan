import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';

const DEFAULT_PRIVACY = `Devi Darshan Taxi Service ("we", "our", "us") operates from Amb, Una district, Himachal Pradesh. This Privacy Policy explains how we handle information you share when submitting a taxi booking request or enquiry on our website.

Information We Collect
When you submit a booking request or enquiry form, we collect the details you provide: your name, mobile number, pickup and drop locations, journey date and time, trip type, passenger count, and any optional notes.

How We Use Your Information
We use this information solely to contact you by phone or WhatsApp, discuss vehicle availability and fares, and coordinate your requested taxi journey.

Data Protection & Sharing
We do not sell, rent, or trade your personal contact details with third parties. We do not collect or store online card or bank payment credentials on this website.

Your Choices & Contact
If you would like to update or remove your booking request details, please call us on +91 99539 36573 or reach out via WhatsApp.`;

export default function PrivacyPolicy() {
  const { settings } = useSite();
  usePublicSeo('privacy');
  const text = settings.legal?.privacyPolicy || DEFAULT_PRIVACY;
  const paragraphs = text.split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <PageHero
        title="Privacy Policy"
        text={`How ${settings.business.name} handles your booking request and enquiry information.`}
        crumbs={[{ name: 'Privacy Policy', path: '/privacy-policy' }]}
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
