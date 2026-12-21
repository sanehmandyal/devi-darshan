import { MapPin, Compass, HeartHandshake, Landmark } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';
import ImageSlot from '../components/ImageSlot';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import { BookButton, CallButton } from '../components/ContactButtons';

export default function About() {
  const { settings } = useSite();
  usePublicSeo('about');
  const a = settings.about;
  const b = settings.business;
  const paragraphs = (a.body || '').split(/\n{2,}/).filter(Boolean);
  const pillars = [
    { icon: MapPin, title: 'Location and service area', text: a.serviceAreaText || `Based in ${b.locality}, ${b.district} district, ${b.region}.` },
    { icon: Compass, title: 'Travel assistance', text: 'Tell us where you want to go and when. We help you plan the journey and agree the details before you travel.' },
    { icon: Landmark, title: 'Local and pilgrimage travel', text: 'We help with local trips as well as travel to temples and religious places across Himachal Pradesh.' },
    { icon: HeartHandshake, title: 'Customer-focused approach', text: 'We speak with every customer directly, so your requirements are understood and confirmed clearly.' },
  ];
  return (
    <>
      <PageHero title={a.heading} text={`A taxi and travel service in ${b.locality}, ${b.region}.`} crumbs={[{ name: 'About', path: '/about' }]} />
      <section className="section">
        <div className="container-x grid items-start gap-12 lg:grid-cols-2">
          <Reveal className="prose-plain text-lg">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            <div className="mt-8 flex flex-wrap gap-3"><BookButton className="btn btn-primary" /><CallButton /></div>
          </Reveal>
          <Reveal delay={0.1}><ImageSlot src={a.image} alt={a.imageAlt || 'Himachal Pradesh landscape'} variant="temple" className="aspect-[4/3] rounded-md shadow-lg shadow-forest-900/10" /></Reveal>
        </div>
      </section>
      <section className="section bg-cream">
        <div className="container-x">
          <SectionHeading eyebrow="What we do" title="How we work" />
          <div className="grid gap-8 sm:grid-cols-2">
            {pillars.map((p) => (
              <Reveal key={p.title} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-forest-700 text-cream"><p.icon size={22} aria-hidden="true" /></span>
                <div><h3 className="text-xl font-semibold">{p.title}</h3><p className="mt-1.5 leading-relaxed text-charcoal-soft">{p.text}</p></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
