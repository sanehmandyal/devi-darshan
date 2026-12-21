import { Service } from '../models/Service.js';
import { Destination } from '../models/Destination.js';
import { FAQ } from '../models/FAQ.js';
import { Vehicle } from '../models/Vehicle.js';
import { Testimonial } from '../models/Testimonial.js';
import { Page } from '../models/Page.js';
import { getSettings } from '../models/WebsiteSettings.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';
import { deleteImage } from '../services/imageService.js';

const SERVICE_FIELDS = ['title', 'shortDescription', 'description', 'icon', 'image', 'tripType', 'availabilityConfirmed', 'isActive', 'order'];
const DEST_FIELDS = ['name', 'category', 'shortDescription', 'description', 'location', 'mapQuery', 'image', 'isActive', 'order'];
const FAQ_FIELDS = ['question', 'answer', 'isActive', 'order'];
const VEHICLE_FIELDS = ['name', 'category', 'seats', 'luggage', 'ac', 'idealFor', 'description', 'features', 'image', 'isActive', 'order'];
const TESTIMONIAL_FIELDS = ['name', 'location', 'route', 'quote', 'rating', 'image', 'isActive', 'order'];

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

async function uniqueSlug(Model, base, excludeId) {
  const root = slugify(base) || 'item';
  let slug = root;
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

// Generic CRUD for Service / Destination / FAQ
function crud({ Model, fields, nameField, hasSlug, hasImage, label }) {
  return {
    list: asyncHandler(async (_req, res) => {
      const data = await Model.find().sort({ order: 1, createdAt: 1 }).lean();
      res.json({ success: true, data });
    }),
    create: asyncHandler(async (req, res) => {
      const data = pick(req.body, fields);
      if (hasSlug) data.slug = await uniqueSlug(Model, data[nameField]);
      const doc = await Model.create(data);
      res.status(201).json({ success: true, data: doc });
    }),
    update: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw new AppError(`${label} not found`, 404);
      const oldPublicId = hasImage ? doc.image?.publicId : null;
      doc.set(pick(req.body, fields));
      if (hasSlug && req.body[nameField] && req.body[nameField] !== doc[nameField]) doc.slug = await uniqueSlug(Model, req.body[nameField], doc._id);
      await doc.save();
      if (hasImage && oldPublicId && oldPublicId !== doc.image?.publicId) deleteImage(oldPublicId);
      res.json({ success: true, data: doc });
    }),
    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) throw new AppError(`${label} not found`, 404);
      if (hasImage && doc.image?.publicId) deleteImage(doc.image.publicId);
      res.json({ success: true, message: `${label} deleted` });
    }),
  };
}

export const servicesAdmin = crud({ Model: Service, fields: SERVICE_FIELDS, nameField: 'title', hasSlug: true, hasImage: true, label: 'Service' });
export const destinationsAdmin = crud({ Model: Destination, fields: DEST_FIELDS, nameField: 'name', hasSlug: true, hasImage: true, label: 'Destination' });
export const faqsAdmin = crud({ Model: FAQ, fields: FAQ_FIELDS, nameField: 'question', hasSlug: false, hasImage: false, label: 'FAQ' });
export const vehiclesAdmin = crud({ Model: Vehicle, fields: VEHICLE_FIELDS, nameField: 'name', hasSlug: true, hasImage: true, label: 'Vehicle' });
export const testimonialsAdmin = crud({ Model: Testimonial, fields: TESTIMONIAL_FIELDS, nameField: 'name', hasSlug: false, hasImage: true, label: 'Testimonial' });

// ---------- Public ----------
export function publicSettings(s) {
  const o = s.toObject();
  delete o.notifications; // private (contains notification email)
  delete o._id;
  delete o.__v;
  delete o.key;
  return o;
}

export const getPublicSite = asyncHandler(async (_req, res) => {
  const [settings, services, destinations, faqs, vehicles, testimonials, pages] = await Promise.all([
    getSettings(),
    Service.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Destination.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    FAQ.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Vehicle.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Testimonial.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Page.find({ status: 'published' }).select('title slug navLabel showInNav').sort({ createdAt: 1 }).lean(),
  ]);
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.json({ success: true, settings: publicSettings(settings), services, destinations, faqs, vehicles, testimonials, pages });
});

// ---------- Settings (admin) ----------
const SETTINGS_GROUPS = ['business', 'contact', 'notifications', 'social', 'home', 'about', 'gallery', 'seo', 'footer', 'banner', 'navigation', 'legal', 'siteUrl'];

export const getAdminSettings = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await getSettings() });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const doc = await getSettings();
  for (const group of SETTINGS_GROUPS) {
    if (req.body[group] === undefined) continue;
    const val = req.body[group];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      for (const [k, v] of Object.entries(val)) doc.set(`${group}.${k}`, v);
    } else {
      doc.set(group, val);
    }
  }
  await doc.save();
  res.json({ success: true, data: doc });
});
