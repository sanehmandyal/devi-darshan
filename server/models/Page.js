import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ['hero', 'content', 'cta', 'gallery', 'faq'], default: 'content' },
    layout: { type: String, enum: ['default', 'split-left', 'split-right', 'centered', 'banner'], default: 'default' },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    heading: { type: String, trim: true, maxlength: 160, default: '' },
    subheading: { type: String, trim: true, maxlength: 300, default: '' },
    bodyHtml: { type: String, maxlength: 20000, default: '' },
    image: { url: { type: String, default: '' }, publicId: { type: String, default: '' }, alt: { type: String, default: '' } },
    ctaLabel: { type: String, trim: true, maxlength: 60, default: '' },
    ctaLink: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { _id: false }
);

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    navLabel: { type: String, trim: true, maxlength: 40, default: '' },
    showInNav: { type: Boolean, default: false },
    sections: { type: [sectionSchema], default: [] },
    faqs: { type: [{ question: String, answer: String, _id: false }], default: [] },
    geoSummary: { type: String, trim: true, maxlength: 1000, default: '' },
    aeoAnswer: { type: String, trim: true, maxlength: 1000, default: '' },
    seo: {
      title: { type: String, default: '', maxlength: 70 },
      description: { type: String, default: '', maxlength: 170 },
      focusKeyword: { type: String, default: '', maxlength: 100 },
      secondaryKeywords: { type: String, default: '', maxlength: 300 },
      canonicalUrl: { type: String, default: '', maxlength: 250 },
      robots: { type: String, default: 'index, follow' },
      ogTitle: { type: String, default: '', maxlength: 100 },
      ogDescription: { type: String, default: '', maxlength: 200 },
      ogImage: { type: String, default: '' },
      schemaType: { type: String, enum: ['WebPage', 'Article', 'Service', 'FAQPage'], default: 'WebPage' },
    },
  },
  { timestamps: true }
);

export const Page = mongoose.model('Page', pageSchema);
