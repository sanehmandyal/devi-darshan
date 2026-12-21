import mongoose from 'mongoose';

const seoSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', maxlength: 70 },
    description: { type: String, default: '', maxlength: 170 },
    keywords: { type: String, default: '', maxlength: 300 },
    ogImage: { type: String, default: '' },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    business: {
      name: { type: String, default: 'Devi Darshan Taxi Service' },
      hindiName: { type: String, default: 'देवी दर्शन टैक्सी सर्विस' },
      category: { type: String, default: 'Taxi Service' },
      address: { type: String, default: 'M4G5+RG4, Amb, Himachal Pradesh 177203, India' },
      locality: { type: String, default: 'Amb' },
      district: { type: String, default: 'Una' },
      region: { type: String, default: 'Himachal Pradesh' },
      postalCode: { type: String, default: '177203' },
      country: { type: String, default: 'IN' },
      plusCode: { type: String, default: 'M4G5+RG4' },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      // Not provided by owner: left empty until verified. Never shown if empty.
      businessHours: { type: String, default: '' },
      email: { type: String, default: '' },
      logoUrl: { type: String, default: '' },
      googleMapsUrl: { type: String, default: '' },
    },
    contact: {
      phone: { type: String, default: '+919953936573' },
      phoneDisplay: { type: String, default: '+91 99539 36573' },
      whatsappNumber: { type: String, default: '919953936573' },
      // Owner confirms the number is WhatsApp-enabled; when false, WhatsApp buttons are hidden.
      whatsappEnabled: { type: Boolean, default: true },
      whatsappGreeting: { type: String, default: 'Hello Devi Darshan Taxi Service, I would like to enquire about a taxi booking.' },
    },
    notifications: {
      bookingEmailEnabled: { type: Boolean, default: true },
      notificationEmail: { type: String, default: '' },
    },
    social: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      x: { type: String, default: '' },
    },
    home: {
      heroHeading: { type: String, default: 'Your Trusted Taxi Partner for Every Journey' },
      heroSubheading: {
        type: String,
        default:
          'Explore Amb, Una and the beautiful destinations of Himachal Pradesh with convenient taxi booking and personalised travel assistance.',
      },
      heroImage: { type: String, default: '' },
      heroImageAlt: { type: String, default: '' },
      introHeading: { type: String, default: 'Local taxi assistance from Amb, Himachal Pradesh' },
      introText: {
        type: String,
        default:
          'Devi Darshan Taxi Service is a taxi and travel service based in Amb, in Una district of Himachal Pradesh. Send a booking request online, call, or message on WhatsApp, and the team will get back to you to discuss your journey.',
      },
      whyChoose: {
        type: [{ title: String, text: String, _id: false }],
        default: [
          { title: 'Local to Amb and Una', text: 'A taxi service based in Amb, familiar with travel in and around Una district.' },
          { title: 'Personalised assistance', text: 'Tell us your journey details and we will discuss the right vehicle and plan with you.' },
          { title: 'Pilgrimage travel support', text: 'Help with travel to temples and religious destinations in Himachal Pradesh.' },
          { title: 'Easy ways to reach us', text: 'Book online, call, or message on WhatsApp, whichever is easiest for you.' },
        ],
      },
      howItWorks: {
        type: [{ title: String, text: String, _id: false }],
        default: [
          { title: 'Send a request', text: 'Fill in the booking form with your pickup, drop, date and passenger details.' },
          { title: 'We review it', text: 'The team checks availability and contacts you on the mobile number you provided.' },
          { title: 'Confirmation', text: 'Your booking is confirmed only after the business confirms it with you directly.' },
          { title: 'Travel', text: 'Your taxi arrives at the agreed pickup time and place.' },
        ],
      },
      ctaBookLabel: { type: String, default: 'Book a Taxi' },
      ctaCallLabel: { type: String, default: 'Call Now' },
      fleetEyebrow: { type: String, default: 'Our Cars & Fleet' },
      fleetHeading: { type: String, default: 'Well-maintained vehicles for every group size' },
      fleetSubheading: {
        type: String,
        default: 'From quick local rides in a sedan to family pilgrimage tours in an Innova Crysta or Tempo Traveller — choose what suits your journey.',
      },
    },
    about: {
      heading: { type: String, default: 'About Devi Darshan Taxi Service' },
      body: {
        type: String,
        default:
          'Devi Darshan Taxi Service (देवी दर्शन टैक्सी सर्विस) is a taxi service based in Amb, Una district, Himachal Pradesh.\n\nWe help travellers with local taxi trips, journeys to nearby towns and outstation travel. We also help families and groups plan travel to temples and pilgrimage destinations across the region.\n\nOur approach is simple: understand where you want to go, discuss the journey with you directly, and confirm the details before you travel.',
      },
      serviceAreaText: {
        type: String,
        default: 'Based in Amb, Una district, Himachal Pradesh. Routes and destinations are confirmed with the business when you make a request.',
      },
      image: { type: String, default: '' },
      imageAlt: { type: String, default: '' },
    },
    gallery: {
      type: [{ url: String, publicId: String, alt: String, credit: String }],
      default: [],
    },
    seo: {
      home: { type: seoSchema, default: () => ({}) },
      about: { type: seoSchema, default: () => ({}) },
      services: { type: seoSchema, default: () => ({}) },
      pilgrimage: { type: seoSchema, default: () => ({}) },
      destinations: { type: seoSchema, default: () => ({}) },
      booking: { type: seoSchema, default: () => ({}) },
      contact: { type: seoSchema, default: () => ({}) },
      privacy: { type: seoSchema, default: () => ({}) },
      terms: { type: seoSchema, default: () => ({}) },
    },
    footer: {
      tagline: { type: String, default: 'A taxi and travel service based in Amb, Una district, Himachal Pradesh.' },
      disclaimer: {
        type: String,
        default: 'Online bookings are requests. A booking is confirmed only after our team contacts you. Fares and vehicle availability are discussed at that time.',
      },
      logoUrl: { type: String, default: '' },
    },
    banner: {
      enabled: { type: Boolean, default: false },
      text: { type: String, default: '' },
      ctaLabel: { type: String, default: '' },
      ctaLink: { type: String, default: '' },
      image: { type: String, default: '' },
    },
    navigation: {
      items: {
        type: [{ label: String, path: String, visible: { type: Boolean, default: true }, _id: false }],
        default: [
          { label: 'Home', path: '/', visible: true },
          { label: 'About', path: '/about', visible: true },
          { label: 'Services', path: '/services', visible: true },
          { label: 'Pilgrimage Tours', path: '/pilgrimage-tours', visible: true },
          { label: 'Destinations', path: '/destinations', visible: true },
          { label: 'Contact', path: '/contact', visible: true },
        ],
      },
    },
    legal: {
      privacyPolicy: { type: String, default: '' },
      termsAndConditions: { type: String, default: '' },
    },
    siteUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export const WebsiteSettings = mongoose.model('WebsiteSettings', settingsSchema);

export async function getSettings() {
  let doc = await WebsiteSettings.findOne({ key: 'main' });
  if (!doc) doc = await WebsiteSettings.create({ key: 'main' });
  return doc;
}
