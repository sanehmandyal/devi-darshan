import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';
import BookingForm from '../components/BookingForm';
import { CallButton, WhatsAppButton } from '../components/ContactButtons';

export default function Booking() {
  usePublicSeo('booking');
  return (
    <>
      <PageHero title="Book your taxi" text="Send us your journey details. We will contact you to discuss and confirm." crumbs={[{ name: 'Book a Taxi', path: '/book-taxi' }]} variant="road" />
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[2fr_1fr]">
          <BookingForm />
          <aside className="h-fit space-y-4 rounded-md bg-cream p-6" aria-label="Other ways to book">
            <h2 className="text-2xl font-semibold">Prefer to talk?</h2>
            <p className="text-charcoal-soft">Call or message us and we will note down your journey details.</p>
            <div className="grid gap-3"><CallButton className="btn btn-primary" showNumber /><WhatsAppButton /></div>
          </aside>
        </div>
      </section>
    </>
  );
}
