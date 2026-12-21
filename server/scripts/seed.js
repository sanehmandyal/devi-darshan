// Seeds EDITABLE starter content. Run once: npm run seed
// Nothing here claims availability, prices or packages: every service is marked
// "availability not confirmed" and every image is blank until the owner uploads a licensed photo.
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Service } from '../models/Service.js';
import { Destination } from '../models/Destination.js';
import { FAQ } from '../models/FAQ.js';
import { getSettings } from '../models/WebsiteSettings.js';

const services = [
  { title: 'Local Taxi Service', icon: 'MapPin', tripType: 'Local Travel', shortDescription: 'Taxi for travel within Amb and nearby areas.', description: 'Request a taxi for local errands, visits and short trips around Amb. Share your pickup and drop details and the team will contact you to discuss.' },
  { title: 'Amb to Una Taxi Service', icon: 'Route', tripType: 'One Way', shortDescription: 'Taxi between Amb and Una.', description: 'Travel between Amb and Una. Send a request with your date and time and the team will get in touch to confirm the details.' },
  { title: 'Outstation Taxi Service', icon: 'Mountain', tripType: 'Outstation', shortDescription: 'Taxi for longer journeys beyond the local area.', description: 'For journeys to other towns and districts. Share your route and dates and we will discuss the plan with you.' },
  { title: 'One-Way Taxi', icon: 'ArrowRight', tripType: 'One Way', shortDescription: 'Travel in one direction without a return.', description: 'Request a one-way trip from your pickup point to your destination. Terms are discussed when you are contacted.' },
  { title: 'Round-Trip Taxi', icon: 'Repeat', tripType: 'Round Trip', shortDescription: 'Travel to a destination and back again.', description: 'Plan a journey with a return. Tell us your dates and the places you want to visit.' },
  { title: 'Temple and Pilgrimage Tours', icon: 'Landmark', tripType: 'Temple Tour', shortDescription: 'Taxi travel to temples and religious places in Himachal Pradesh.', description: 'Request travel to temples and pilgrimage destinations. Tell us which places you wish to visit and we will discuss the arrangements.' },
  { title: 'Family Travel', icon: 'Users', tripType: 'Outstation', shortDescription: 'Travel arrangements for families and groups.', description: 'Tell us how many people are travelling and your needs, and we will discuss suitable vehicle options.' },
  { title: 'Airport and Railway Station Transfers', icon: 'Plane', tripType: 'One Way', shortDescription: 'Pickup and drop for airports and railway stations.', description: 'Request a transfer to or from an airport or railway station. Share your timings so we can plan with you.' },
  { title: 'Customised Travel Packages', icon: 'Compass', tripType: 'Outstation', shortDescription: 'Tell us your plan and we will help shape the trip.', description: 'Have a specific itinerary in mind? Send us the details and we will discuss what can be arranged.' },
].map((s, i) => ({ ...s, slug: s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), order: i, availabilityConfirmed: false, isActive: true }));

// Descriptions limited to widely known, stable facts. Owner should review and edit.
const destinations = [
  { name: 'Chintpurni Temple', location: 'Bharwain, Una district, Himachal Pradesh', mapQuery: 'Chintpurni Temple, Himachal Pradesh', shortDescription: 'A well-known Shakti Peeth temple dedicated to Mata Chintpurni Devi, in Una district.', description: 'Chintpurni is a prominent Hindu pilgrimage site in Una district, dedicated to Goddess Chintpurni (Chhinnamastika). It is one of the Shakti Peeths and draws devotees throughout the year. Please verify temple timings locally before travel.' },
  { name: 'Jwala Ji Temple', location: 'Jawalamukhi, Kangra district, Himachal Pradesh', mapQuery: 'Jwala Ji Temple, Himachal Pradesh', shortDescription: 'A Shakti Peeth temple in Jawalamukhi known for its natural eternal flames.', description: 'Jwala Ji (Jwalamukhi) temple in Kangra district is a Shakti Peeth where natural flames are worshipped as the goddess. Please verify temple timings locally before travel.' },
  { name: 'Baglamukhi Temple', location: 'Bankhandi, Kangra district, Himachal Pradesh', mapQuery: 'Baglamukhi Temple Bankhandi, Himachal Pradesh', shortDescription: 'A temple dedicated to Goddess Baglamukhi, near Kangra.', description: 'The Baglamukhi temple at Bankhandi is dedicated to Goddess Baglamukhi, one of the Dasa Mahavidyas. Please verify temple timings locally before travel.' },
  { name: 'Naina Devi Temple', location: 'Naina Devi, Bilaspur district, Himachal Pradesh', mapQuery: 'Naina Devi Temple, Himachal Pradesh', shortDescription: 'A hilltop Shakti Peeth temple in Bilaspur district.', description: 'Naina Devi is a hilltop Shakti Peeth in Bilaspur district, known for its mountain setting. Please verify temple timings locally before travel.' },
  { name: 'Baba Balak Nath Temple', location: 'Deot Sidh, Hamirpur district, Himachal Pradesh', mapQuery: 'Baba Balak Nath Temple Deot Sidh, Himachal Pradesh', shortDescription: 'A cave temple at Deot Sidh dedicated to Baba Balak Nath.', description: 'The Baba Balak Nath temple at Deot Sidh in Hamirpur district is a popular cave shrine. Please verify temple timings and any entry rules locally before travel.' },
].map((d, i) => {
  const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return { ...d, slug, category: 'Pilgrimage', order: i, isActive: true, image: { url: `/images/${slug}.jpg`, publicId: '', alt: `${d.name}`, credit: '' } };
});

const faqs = [
  { question: 'Is my booking confirmed when I submit the form?', answer: 'No. The form sends a booking request. It is confirmed only after our team contacts you and agrees the details with you.' },
  { question: 'How will I know if my request is accepted?', answer: 'We will contact you on the mobile number you provide. You can also call or message us on WhatsApp.' },
  { question: 'Can I enquire about temple and pilgrimage travel?', answer: 'Yes. Use the enquiry button on any destination or send a booking request with the Temple Tour trip type, and we will discuss the arrangements with you.' },
  { question: 'Where is Devi Darshan Taxi Service located?', answer: 'We are based in Amb, Una district, Himachal Pradesh (M4G5+RG4, Amb, Himachal Pradesh 177203).' },
  { question: 'How do I get fares and vehicle details?', answer: 'Fares and vehicle options depend on the route and dates. Send a request or call us and we will discuss these with you.' },
].map((f, i) => ({ ...f, order: i, isActive: true }));

await mongoose.connect(env.mongoUri);
if ((await Service.countDocuments()) === 0) await Service.insertMany(services);
if ((await Destination.countDocuments()) === 0) await Destination.insertMany(destinations);
if ((await FAQ.countDocuments()) === 0) await FAQ.insertMany(faqs);
const settings = await getSettings();
if (!settings.home?.heroImage) {
  settings.home.heroImage = '/images/hero-himachal.jpg';
  settings.home.heroImageAlt = 'Scenic Himachal Pradesh mountain highway with taxi';
}
if (!settings.about?.image) {
  settings.about.image = '/images/about-valley.jpg';
  settings.about.imageAlt = 'Green mountain valley road in Himachal Pradesh';
}
await settings.save();
console.info('Seed complete (existing content is never overwritten).');
await mongoose.disconnect();
