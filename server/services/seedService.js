import { Service } from '../models/Service.js';
import { Destination } from '../models/Destination.js';
import { FAQ } from '../models/FAQ.js';
import { Vehicle } from '../models/Vehicle.js';
import { getSettings } from '../models/WebsiteSettings.js';

const starterServices = [
  {
    title: 'Local Taxi Service',
    icon: 'MapPin',
    tripType: 'Local Travel',
    shortDescription: 'Quick, reliable sedan & hatchback rides for travel within Amb and nearby areas.',
    description: 'Request a clean AC taxi for local errands, family visits, railway station pickups and short trips around Amb and Gagret. Share your pickup and drop details and our team will confirm promptly.',
    image: { url: '/images/sedan-dzire.jpg', publicId: '', alt: 'Clean white sedan taxi in Amb, Himachal Pradesh' },
  },
  {
    title: 'Amb to Una Taxi Service',
    icon: 'Route',
    tripType: 'One Way',
    shortDescription: 'Direct one-way and return taxis between Amb and Una town.',
    description: 'Comfortable daily travel between Amb and Una (court, hospital, railway station, bus stand or offices). Book your preferred time and our driver will meet you at your doorstep.',
    image: { url: '/images/about-valley.jpg', publicId: '', alt: 'Scenic Amb to Una highway in Himachal Pradesh' },
  },
  {
    title: 'Outstation Taxi Service',
    icon: 'Mountain',
    tripType: 'Outstation',
    shortDescription: 'Comfortable sedans and SUVs for Shimla, Manali, Dharamshala, Chandigarh & Delhi.',
    description: 'Plan outstation journeys across Himachal Pradesh, Punjab and Delhi NCR with experienced hill drivers. Tell us your route, dates and group size for a tailored vehicle plan.',
    image: { url: '/images/innova-crysta.jpg', publicId: '', alt: 'Toyota Innova Crysta SUV for Himachal outstation travel' },
  },
  {
    title: 'One-Way Taxi',
    icon: 'ArrowRight',
    tripType: 'One Way',
    shortDescription: 'Pay-for-one-side convenience without round-trip obligation.',
    description: 'Request a one-way drop from Amb or Una to Chandigarh, Delhi, Jalandhar, Pathankot or nearby hill towns. Details and availability are confirmed directly with you.',
    image: { url: '/images/hero-himachal.jpg', publicId: '', alt: 'White sedan taxi on Himachal mountain highway' },
  },
  {
    title: 'Round-Trip Taxi',
    icon: 'Repeat',
    tripType: 'Round Trip',
    shortDescription: 'Same-day or multi-day return trips with a dedicated car and driver.',
    description: 'Travel at your own pace with a dedicated vehicle waiting for your return. Ideal for family functions, business visits and multi-stop sightseeing.',
    image: { url: '/images/suv-ertiga.jpg', publicId: '', alt: 'Maruti Suzuki Ertiga 7-seater for round-trip travel' },
  },
  {
    title: 'Temple and Pilgrimage Tours',
    icon: 'Landmark',
    tripType: 'Temple Tour',
    shortDescription: 'Guided darshan circuits to Chintpurni, Jwala Ji, Baglamukhi, Naina Devi & Baba Balak Nath.',
    description: 'Peaceful, family-friendly pilgrimage tours covering Himachal Pradesh Shakti Peeths and major shrines. Multi-temple day plans or overnight circuits tailored to your family.',
    image: { url: '/images/chintpurni-temple.jpg', publicId: '', alt: 'Chintpurni Devi Temple in Una, Himachal Pradesh' },
  },
  {
    title: 'Family & Group Travel',
    icon: 'Users',
    tripType: 'Outstation',
    shortDescription: 'Spacious 7-seater Ertiga, Innova Crysta & 12-seater Tempo Traveller options.',
    description: 'Travelling with elders, kids or a large group? Choose from our spacious SUVs and push-back Tempo Travellers with ample luggage space for a relaxed mountain journey.',
    image: { url: '/images/tempo-traveller.jpg', publicId: '', alt: 'Force Tempo Traveller for group and family travel' },
  },
  {
    title: 'Airport and Railway Station Transfers',
    icon: 'Plane',
    tripType: 'One Way',
    shortDescription: 'On-time pickup and drop for Chandigarh, Amritsar, Kangra (Gaggal) airports & Una/Amb stations.',
    description: 'Punctual airport and railway station transfers with luggage assistance. Share your flight or train number and timings so we plan your pickup seamlessly.',
    image: { url: '/images/taxi-fleet.jpg', publicId: '', alt: 'Devi Darshan Taxi Service fleet ready for airport transfers' },
  },
  {
    title: 'Customised Travel Packages',
    icon: 'Compass',
    tripType: 'Outstation',
    shortDescription: 'Multi-day Himachal sightseeing itineraries crafted around your schedule.',
    description: 'Combine temple darshan with hill stations like Dharamshala, Dalhousie, Shimla or Manali. Share your dream itinerary and we will arrange the right car and route.',
    image: { url: '/images/manali-valley.jpg', publicId: '', alt: 'Manali valley mountain tour in Himachal Pradesh' },
  },
].map((s, i) => ({ ...s, slug: s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), order: i, availabilityConfirmed: false, isActive: true }));

const starterDestinations = [
  {
    name: 'Chintpurni Temple',
    category: 'Pilgrimage',
    location: 'Bharwain, Una district, Himachal Pradesh',
    mapQuery: 'Chintpurni Temple, Himachal Pradesh',
    shortDescription: 'A revered Shakti Peeth temple dedicated to Mata Chintpurni Devi in Una district, ~30 km from Amb.',
    description: 'Mata Chintpurni Temple is one of the most prominent Shakti Peeths in North India, situated in the scenic hills of Una district. Devotees visit throughout the year seeking blessings of Goddess Chhinnamastika. Easy day trip from Amb.',
    imageUrl: '/images/chintpurni-temple.jpg',
  },
  {
    name: 'Jwala Ji Temple',
    category: 'Pilgrimage',
    location: 'Jawalamukhi, Kangra district, Himachal Pradesh',
    mapQuery: 'Jwala Ji Temple, Himachal Pradesh',
    shortDescription: 'Famous Shakti Peeth in Jawalamukhi worshipped for its natural eternal flames.',
    description: 'Jwala Ji (Jwalamukhi) Temple in Kangra district is renowned for the nine natural eternal flames emerging from rock crevices, worshipped as manifestations of Goddess Durga. Often combined with Chintpurni and Baglamukhi darshan.',
    imageUrl: '/images/jwala-ji-temple.jpg',
  },
  {
    name: 'Baglamukhi Temple',
    category: 'Pilgrimage',
    location: 'Bankhandi, Kangra district, Himachal Pradesh',
    mapQuery: 'Baglamukhi Temple Bankhandi, Himachal Pradesh',
    shortDescription: 'Sacred temple dedicated to Goddess Baglamukhi amidst peaceful Kangra hills.',
    description: 'Located at Bankhandi on the Kangra-Hoshiarpur route, Mata Baglamukhi Temple is dedicated to one of the Dasa Mahavidyas and is known for its vibrant yellow architecture and serene spiritual ambience.',
    imageUrl: '/images/baglamukhi-temple.jpg',
  },
  {
    name: 'Naina Devi Temple',
    category: 'Pilgrimage',
    location: 'Naina Devi, Bilaspur district, Himachal Pradesh',
    mapQuery: 'Naina Devi Temple, Himachal Pradesh',
    shortDescription: 'Hilltop Shakti Peeth overlooking Gobind Sagar Lake in Bilaspur district.',
    description: 'Perched atop a scenic hill in Bilaspur district overlooking the turquoise waters of Gobind Sagar Lake, Shri Naina Devi Ji Temple is a major Shakti Peeth accessible via scenic winding roads or ropeway.',
    imageUrl: '/images/naina-devi-temple.jpg',
  },
  {
    name: 'Baba Balak Nath Temple',
    category: 'Pilgrimage',
    location: 'Deot Sidh, Hamirpur district, Himachal Pradesh',
    mapQuery: 'Baba Balak Nath Temple Deot Sidh, Himachal Pradesh',
    shortDescription: 'Historic hillside cave shrine at Deot Sidh dedicated to Baba Balak Nath.',
    description: 'Situated in the lush hills of Hamirpur district, Deot Sidh is a revered cave shrine dedicated to Baba Balak Nath. Surrounded by pine forests, it welcomes pilgrims year-round.',
    imageUrl: '/images/baba-balak-nath-temple.jpg',
  },
  {
    name: 'Dharamshala & McLeod Ganj',
    category: 'Sightseeing',
    location: 'Kangra district, Himachal Pradesh',
    mapQuery: 'McLeod Ganj, Dharamshala, Himachal Pradesh',
    shortDescription: 'Snow-capped Dhauladhar views, Tibetan monasteries, Bhagsu Waterfall & Kangra tea gardens.',
    description: 'Set against the dramatic Dhauladhar mountain range, Dharamshala and McLeod Ganj offer peaceful monasteries, colourful prayer flags, Bhagsu Nag Temple and Waterfall, Dal Lake, and vibrant cafes.',
    imageUrl: '/images/dharamshala-mcleodganj.jpg',
  },
  {
    name: 'Shimla & Kufri',
    category: 'Sightseeing',
    location: 'Shimla district, Himachal Pradesh',
    mapQuery: 'Shimla, Himachal Pradesh',
    shortDescription: 'Queen of Hills featuring Mall Road, The Ridge, Jakhoo Temple and pine-clad Kufri.',
    description: 'Himachal Pradesh’s capital blends colonial-era heritage architecture, deodar forests, Jakhoo Hanuman Temple, Christ Church on The Ridge, and nearby snow-viewpoint Kufri.',
    imageUrl: '/images/shimla-hills.jpg',
  },
  {
    name: 'Manali & Solang Valley',
    category: 'Sightseeing',
    location: 'Kullu district, Himachal Pradesh',
    mapQuery: 'Manali, Himachal Pradesh',
    shortDescription: 'Himalayan river valleys, Hadimba Devi Temple, Solang snow slopes & Atal Tunnel.',
    description: 'A classic Himalayan getaway offering cedar forests, the Beas River, Hadimba Devi Temple, Vashisht hot springs, and adventure/snow views at Solang Valley and Atal Tunnel.',
    imageUrl: '/images/manali-valley.jpg',
  },
  {
    name: 'Dalhousie & Khajjiar',
    category: 'Sightseeing',
    location: 'Chamba district, Himachal Pradesh',
    mapQuery: 'Khajjiar, Himachal Pradesh',
    shortDescription: 'Misty colonial hill town and Khajjiar’s famous green meadow ("Mini Switzerland").',
    description: 'Enjoy peaceful deodar forests in Dalhousie and the saucer-shaped emerald meadow and lake of Khajjiar, surrounded by dense pine woods in Chamba district.',
    imageUrl: '/images/dalhousie-khajjiar.jpg',
  },
  {
    name: 'Amb & Una Valley Circuit',
    category: 'Nearby',
    location: 'Amb - Gagret - Una, Himachal Pradesh',
    mapQuery: 'Amb, Una, Himachal Pradesh',
    shortDescription: 'Convenient local travel across Amb, Gagret, Una town, and nearby Shivalik viewpoints.',
    description: 'Quick local taxi coverage for Amb, Gagret, Daulatpur, Una railway station, offices, markets and nearby Shivalik foothills.',
    imageUrl: '/images/about-valley.jpg',
  },
  {
    name: 'Kangra Valley & Highway Tour',
    category: 'Nearby',
    location: 'Kangra district, Himachal Pradesh',
    mapQuery: 'Kangra Fort, Himachal Pradesh',
    shortDescription: 'Scenic foothill drives to Kangra Fort, Brajeshwari Devi Temple and Palampur.',
    description: 'Explore the historic Kangra Fort, Mata Brajeshwari Devi Temple, and lush tea estates of Palampur on a comfortable day trip from Amb and Una.',
    imageUrl: '/images/hero-himachal.jpg',
  },
].map((d, i) => {
  const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return {
    name: d.name,
    slug,
    category: d.category,
    location: d.location,
    mapQuery: d.mapQuery,
    shortDescription: d.shortDescription,
    description: d.description,
    order: i,
    isActive: true,
    image: { url: d.imageUrl, publicId: '', alt: d.name, credit: '' },
  };
});

const starterFaqs = [
  { question: 'Is my booking confirmed when I submit the form?', answer: 'No. The form sends a booking request. It is confirmed only after our team contacts you and agrees the details with you.' },
  { question: 'How will I know if my request is accepted?', answer: 'We will contact you on the mobile number you provide. You can also call or message us on WhatsApp.' },
  { question: 'Can I enquire about temple and pilgrimage travel?', answer: 'Yes. Use the enquiry button on any destination or send a booking request with the Temple Tour trip type, and we will discuss the arrangements with you.' },
  { question: 'Where is Devi Darshan Taxi Service located?', answer: 'We are based in Amb, Una district, Himachal Pradesh (M4G5+RG4, Amb, Himachal Pradesh 177203).' },
  { question: 'How do I get fares and vehicle details?', answer: 'Fares and vehicle options depend on the route and dates. Send a request or call us and we will discuss these with you.' },
].map((f, i) => ({ ...f, order: i, isActive: true }));

const starterGallery = [
  { url: '/images/taxi-fleet.jpg', publicId: '', alt: 'Devi Darshan Taxi Service fleet in Himachal Pradesh', credit: '' },
  { url: '/images/sedan-dzire.jpg', publicId: '', alt: 'Sedan taxi at mountain viewpoint', credit: '' },
  { url: '/images/innova-crysta.jpg', publicId: '', alt: 'Toyota Innova Crysta in Himachal Pradesh', credit: '' },
  { url: '/images/chintpurni-temple.jpg', publicId: '', alt: 'Chintpurni Temple, Una', credit: '' },
  { url: '/images/dharamshala-mcleodganj.jpg', publicId: '', alt: 'Dharamshala & McLeod Ganj', credit: '' },
  { url: '/images/manali-valley.jpg', publicId: '', alt: 'Manali & Solang Valley', credit: '' },
  { url: '/images/shimla-hills.jpg', publicId: '', alt: 'Shimla heritage hills', credit: '' },
  { url: '/images/dalhousie-khajjiar.jpg', publicId: '', alt: 'Khajjiar meadow near Dalhousie', credit: '' },
];

const starterVehicles = [
  {
    name: 'Maruti Suzuki Dzire / Etios',
    slug: 'sedan-dzire',
    category: 'Sedan',
    seats: '4 Passengers',
    luggage: '2-3 Bags',
    ac: 'AC & Heater',
    idealFor: 'Local Amb-Una rides, airport transfers & couples',
    description: 'Clean, fuel-efficient compact sedan ideal for smooth highway rides, local visits, and comfortable temple darshan trips for up to 4 guests.',
    features: ['Comfortable rear seating', 'Experienced local hill driver', 'Clean & sanitized cabin'],
    image: { url: '/images/sedan-dzire.jpg', publicId: '', alt: 'White sedan taxi parked at a scenic Himachal Pradesh mountain viewpoint' },
    isActive: true,
    order: 0,
  },
  {
    name: 'Maruti Suzuki Ertiga',
    slug: 'suv-ertiga',
    category: 'Family MPV',
    seats: '6-7 Passengers',
    luggage: '4 Bags',
    ac: 'Dual AC & Heater',
    idealFor: 'Family temple tours & outstation hill trips',
    description: 'Spacious 7-seater family MPV with generous legroom and smooth suspension, great for Shakti Peeth circuits and Himachal family holidays.',
    features: ['Foldable rear luggage space', 'Rear AC vents', 'Smooth hill-climb comfort'],
    image: { url: '/images/suv-ertiga.jpg', publicId: '', alt: 'White Maruti Suzuki Ertiga 7-seater taxi beside a Himachal Pradesh valley road' },
    isActive: true,
    order: 1,
  },
  {
    name: 'Toyota Innova Crysta',
    slug: 'innova-crysta',
    category: 'Premium SUV',
    seats: '6-7 Passengers',
    luggage: '5 Bags',
    ac: 'Climate Control AC',
    idealFor: 'Long Himachal tours (Shimla, Manali, Dharamshala)',
    description: 'Premium long-distance tourer built for mountain highways. Offers plush captain/bench seating, superior stability, and ample luggage room.',
    features: ['Plush captain-seat comfort', 'Powerful mountain performance', 'Ample boot & roof carrier'],
    image: { url: '/images/innova-crysta.jpg', publicId: '', alt: 'Pearl white Toyota Innova Crysta SUV at a Himalayan overlook' },
    isActive: true,
    order: 2,
  },
  {
    name: 'Force Tempo Traveller',
    slug: 'tempo-traveller',
    category: 'Group Traveller',
    seats: '12-17 Passengers',
    luggage: '10+ Bags',
    ac: 'Full AC Push-back Seats',
    idealFor: 'Joint families, group yatras & corporate/wedding travel',
    description: 'High-roof tourist coach with push-back reclining seats and wide windows so the whole group can travel together comfortably across Himachal.',
    features: ['Push-back reclining seats', 'Large luggage bay', 'Music system & charging points'],
    image: { url: '/images/tempo-traveller.jpg', publicId: '', alt: 'White Force Tempo Traveller tourist minibus on a Himachal mountain road' },
    isActive: true,
    order: 3,
  },
];

/**
 * Seeds starter content safely without overwriting existing owner edits.
 */
export async function ensureStarterData() {
  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany(starterServices);
  } else {
    // Fill missing service images on starter services if blank
    for (const s of starterServices) {
      await Service.updateOne(
        { slug: s.slug, $or: [{ 'image.url': { $exists: false } }, { 'image.url': '' }] },
        { $set: { image: s.image } }
      );
    }
  }

  // Insert any missing starter destinations by slug without touching existing ones
  for (const d of starterDestinations) {
    const exists = await Destination.exists({ slug: d.slug });
    if (!exists) await Destination.create(d);
  }

  if ((await FAQ.countDocuments()) === 0) await FAQ.insertMany(starterFaqs);
  if ((await Vehicle.countDocuments()) === 0) await Vehicle.insertMany(starterVehicles);

  const settings = await getSettings();
  let changed = false;
  if (!settings.business?.logoUrl) {
    settings.business.logoUrl = '/images/logo.jpg';
    changed = true;
  }
  if (!settings.home?.heroImage) {
    settings.home.heroImage = '/images/hero-himachal.jpg';
    settings.home.heroImageAlt = 'Scenic Himachal Pradesh mountain highway with taxi';
    changed = true;
  }
  if (!settings.about?.image) {
    settings.about.image = '/images/about-valley.jpg';
    settings.about.imageAlt = 'Green mountain valley road in Himachal Pradesh';
    changed = true;
  }
  if (!settings.gallery || settings.gallery.length <= 1) {
    settings.gallery = starterGallery;
    changed = true;
  }
  if (settings.navigation?.items?.some((n) => n.path === '/pilgrimage-tours')) {
    settings.navigation.items = settings.navigation.items.map((n) =>
      n.path === '/pilgrimage-tours' ? { label: 'Cars', path: '/cars', visible: true } : n
    );
    changed = true;
  }
  if (settings.contact?.phone === '+919953936573') {
    settings.contact.phone = '+919418405986';
    settings.contact.phoneDisplay = '+91 94184 05986';
    settings.contact.whatsappNumber = '919418405986';
    changed = true;
  }
  if (changed) await settings.save();
}
