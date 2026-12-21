import { Page } from '../models/Page.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';

async function uniquePageSlug(base, excludeId) {
  const root = slugify(base) || 'page';
  let slug = root;
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Page.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

export const listPages = asyncHandler(async (_req, res) => {
  const data = await Page.find().sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data });
});

export const createPage = asyncHandler(async (req, res) => {
  const slug = await uniquePageSlug(req.body.slug || req.body.title);
  const doc = await Page.create({ ...req.body, slug });
  res.status(201).json({ success: true, data: doc });
});

export const updatePage = asyncHandler(async (req, res) => {
  const doc = await Page.findById(req.params.id);
  if (!doc) throw new AppError('Page not found', 404);
  const nextSlug = req.body.slug && req.body.slug !== doc.slug ? await uniquePageSlug(req.body.slug, doc._id) : doc.slug;
  doc.set({ ...req.body, slug: nextSlug });
  await doc.save();
  res.json({ success: true, data: doc });
});

export const deletePage = asyncHandler(async (req, res) => {
  const doc = await Page.findByIdAndDelete(req.params.id);
  if (!doc) throw new AppError('Page not found', 404);
  res.json({ success: true, message: 'Page deleted' });
});

export const getPublicPageBySlug = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase().trim();
  const page = await Page.findOne({ slug, status: 'published' }).lean();
  if (!page) throw new AppError('Page not found', 404);
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.json({ success: true, data: page });
});
