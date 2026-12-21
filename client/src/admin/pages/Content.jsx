import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSettingsDraft } from '../useSettingsDraft';
import { ErrorState, Loading } from '../../components/States';
import { ImageInput, Notice, PageTitle, TextArea, TextField, Checkbox } from '../components/ui';

const TABS = ['Homepage', 'About Us', 'Gallery', 'Banner & Nav', 'Footer & Legal', 'SEO'];
const SEO_PAGES = [
  ['home', 'Home'],
  ['about', 'About'],
  ['services', 'Services'],
  ['pilgrimage', 'Pilgrimage Tours'],
  ['destinations', 'Destinations'],
  ['booking', 'Book a Taxi'],
  ['contact', 'Contact'],
  ['privacy', 'Privacy Policy'],
  ['terms', 'Terms & Conditions'],
];

function ListEditor({ label, items = [], onChange }) {
  const upd = (i, k, v) => onChange(items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)));
  return (
    <fieldset className="space-y-3">
      <legend className="label">{label}</legend>
      {items.map((it, i) => (
        <div key={i} className="grid gap-3 rounded-md border border-sand-dark/60 p-3 sm:grid-cols-[1fr_2fr_auto]">
          <TextField label="Title" value={it.title} onChange={(v) => upd(i, 'title', v)} />
          <TextField label="Text" value={it.text} onChange={(v) => upd(i, 'text', v)} />
          <button type="button" className="btn btn-sm self-end text-red-700 hover:bg-red-50" aria-label="Remove item" onClick={() => onChange(items.filter((_, idx) => idx !== i))}><Trash2 size={16} /></button>
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange([...items, { title: '', text: '' }])}><Plus size={16} /> Add item</button>
    </fieldset>
  );
}

export default function Content() {
  const { draft, set, save, saving, notice, loadError, reload } = useSettingsDraft();
  const [tab, setTab] = useState(0);
  if (loadError) return <ErrorState message={loadError} onRetry={reload} />;
  if (!draft) return <Loading />;
  const { home, about, gallery = [], banner = {}, navigation = {}, footer = {}, legal = {}, seo = {} } = draft;
  const SaveBtn = ({ groups, label }) => <button type="button" className="btn btn-primary" disabled={!!saving} onClick={() => save(groups, label)}>{saving === label ? 'Saving...' : `Save ${label}`}</button>;

  return (
    <>
      <PageTitle title="Website content" text="Edit what visitors see. Services, destinations and FAQs have their own sections in the menu." />
      <div role="tablist" aria-label="Content sections" className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t, i) => <button key={t} role="tab" aria-selected={tab === i} type="button" onClick={() => setTab(i)} className={`min-h-10 rounded-md border px-4 text-sm font-semibold ${tab === i ? 'border-forest-700 bg-forest-700 text-cream' : 'border-sand-dark bg-white hover:bg-sand'}`}>{t}</button>)}
      </div>
      <div className="mb-4"><Notice {...notice} /></div>

      <div role="tabpanel" className="space-y-5 rounded-md border border-sand-dark/60 bg-white p-5">
        {tab === 0 && (
          <>
            <TextField label="Hero heading" value={home.heroHeading} onChange={(v) => set('home', 'heroHeading', v)} />
            <TextArea label="Hero supporting text" value={home.heroSubheading} onChange={(v) => set('home', 'heroSubheading', v)} rows={3} />
            <ImageInput label="Hero photo" url={home.heroImage} onChange={(x) => set('home', 'heroImage', x.url)} folder="site" />
            <TextField label="Hero photo description (alt text)" value={home.heroImageAlt} onChange={(v) => set('home', 'heroImageAlt', v)} />
            <TextField label="Introduction heading" value={home.introHeading} onChange={(v) => set('home', 'introHeading', v)} />
            <TextArea label="Introduction text" value={home.introText} onChange={(v) => set('home', 'introText', v)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Primary CTA button text" value={home.ctaBookLabel} onChange={(v) => set('home', 'ctaBookLabel', v)} />
              <TextField label="Call button text" value={home.ctaCallLabel} onChange={(v) => set('home', 'ctaCallLabel', v)} />
            </div>
            <TextField label="Fleet section eyebrow" value={home.fleetEyebrow} onChange={(v) => set('home', 'fleetEyebrow', v)} />
            <TextField label="Fleet section heading" value={home.fleetHeading} onChange={(v) => set('home', 'fleetHeading', v)} />
            <TextArea label="Fleet section subheading" rows={2} value={home.fleetSubheading} onChange={(v) => set('home', 'fleetSubheading', v)} />
            <ListEditor label="Why choose us" items={home.whyChoose} onChange={(v) => set('home', 'whyChoose', v)} />
            <ListEditor label="How booking works" items={home.howItWorks} onChange={(v) => set('home', 'howItWorks', v)} />
            <SaveBtn groups={['home']} label="Homepage" />
          </>
        )}
        {tab === 1 && (
          <>
            <TextField label="Page heading" value={about.heading} onChange={(v) => set('about', 'heading', v)} />
            <TextArea label="About text" rows={9} hint="Separate paragraphs with a blank line. Do not add unverified history, awards or numbers." value={about.body} onChange={(v) => set('about', 'body', v)} />
            <TextArea label="Service area text" rows={3} value={about.serviceAreaText} onChange={(v) => set('about', 'serviceAreaText', v)} />
            <ImageInput label="About page photo" url={about.image} onChange={(x) => set('about', 'image', x.url)} folder="site" />
            <TextField label="Photo description (alt text)" value={about.imageAlt} onChange={(v) => set('about', 'imageAlt', v)} />
            <SaveBtn groups={['about']} label="About Us" />
          </>
        )}
        {tab === 2 && (
          <>
            <p className="text-charcoal-soft">Photos shown in the gallery on the Destinations page. Only add photographs you own or are licensed to use.</p>
            {gallery.map((g, i) => (
              <div key={i} className="space-y-3 rounded-md border border-sand-dark/60 p-3">
                <ImageInput label={`Photo ${i + 1}`} url={g.url} folder="gallery" onChange={(x) => set('gallery', null, gallery.map((it, idx) => (idx === i ? { ...it, ...x } : it)))} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="Description (alt text)" value={g.alt} onChange={(v) => set('gallery', null, gallery.map((it, idx) => (idx === i ? { ...it, alt: v } : it)))} />
                  <TextField label="Credit / licence" value={g.credit} onChange={(v) => set('gallery', null, gallery.map((it, idx) => (idx === i ? { ...it, credit: v } : it)))} />
                </div>
                <button type="button" className="btn btn-sm text-red-700 hover:bg-red-50" onClick={() => set('gallery', null, gallery.filter((_, idx) => idx !== i))}><Trash2 size={16} /> Remove</button>
              </div>
            ))}
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => set('gallery', null, [...gallery, { url: '', publicId: '', alt: '', credit: '' }])}><Plus size={16} /> Add photo</button>
              <SaveBtn groups={['gallery']} label="Gallery" />
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <Checkbox label="Show announcement banner" checked={banner.enabled} onChange={(v) => set('banner', 'enabled', v)} />
            <TextField label="Banner text" value={banner.text} onChange={(v) => set('banner', 'text', v)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Banner CTA text" value={banner.ctaLabel} onChange={(v) => set('banner', 'ctaLabel', v)} />
              <TextField label="Banner CTA link" value={banner.ctaLink} onChange={(v) => set('banner', 'ctaLink', v)} />
            </div>
            <fieldset className="space-y-3 pt-2">
              <legend className="label">Header Navigation Links</legend>
              {(navigation.items || []).map((it, i) => (
                <div key={i} className="grid items-center gap-3 rounded-md border border-sand-dark/60 p-3 sm:grid-cols-[1fr_1fr_auto]">
                  <TextField label="Label" value={it.label} onChange={(v) => set('navigation', 'items', navigation.items.map((x, idx) => (idx === i ? { ...x, label: v } : x)))} />
                  <TextField label="Path" value={it.path} onChange={(v) => set('navigation', 'items', navigation.items.map((x, idx) => (idx === i ? { ...x, path: v } : x)))} />
                  <Checkbox label="Show" checked={it.visible !== false} onChange={(v) => set('navigation', 'items', navigation.items.map((x, idx) => (idx === i ? { ...x, visible: v } : x)))} />
                </div>
              ))}
            </fieldset>
            <SaveBtn groups={['banner', 'navigation']} label="Banner & Nav" />
          </>
        )}
        {tab === 4 && (
          <>
            <TextArea label="Footer tagline" rows={2} value={footer.tagline} onChange={(v) => set('footer', 'tagline', v)} />
            <TextArea label="Footer booking disclaimer" rows={3} value={footer.disclaimer} onChange={(v) => set('footer', 'disclaimer', v)} />
            <TextArea label="Privacy Policy text" rows={8} hint="Leave blank to use the built-in Privacy Policy. Separate paragraphs with a blank line." value={legal.privacyPolicy} onChange={(v) => set('legal', 'privacyPolicy', v)} />
            <TextArea label="Terms and Conditions text" rows={8} hint="Leave blank to use the built-in Terms & Conditions. Separate paragraphs with a blank line." value={legal.termsAndConditions} onChange={(v) => set('legal', 'termsAndConditions', v)} />
            <SaveBtn groups={['footer', 'legal']} label="Footer & Legal" />
          </>
        )}
        {tab === 5 && (
          <>
            <TextField label="Website address (for canonical URLs and sitemap)" hint="e.g. https://www.yourdomain.com (no trailing slash)" value={draft.siteUrl} onChange={(v) => set('siteUrl', null, v)} />
            {SEO_PAGES.map(([key, label]) => {
              const s = seo[key] || {};
              const upd = (k, v) => set('seo', null, { ...seo, [key]: { ...s, [k]: v } });
              return (
                <fieldset key={key} className="space-y-3 rounded-md border border-sand-dark/60 p-4">
                  <legend className="px-1 font-semibold text-forest-800">{label} page</legend>
                  <TextField label="Title tag" hint={`${(s.title || '').length}/70. Leave blank to use the built-in default.`} maxLength={70} value={s.title} onChange={(v) => upd('title', v)} />
                  <TextArea label="Meta description" rows={2} hint={`${(s.description || '').length}/170`} maxLength={170} value={s.description} onChange={(v) => upd('description', v)} />
                  <TextField label="Keywords (optional, comma-separated)" maxLength={300} value={s.keywords} onChange={(v) => upd('keywords', v)} />
                  <TextField label="Social share image URL" value={s.ogImage} onChange={(v) => upd('ogImage', v)} />
                </fieldset>
              );
            })}
            <SaveBtn groups={['seo', 'siteUrl']} label="SEO" />
          </>
        )}
      </div>
    </>
  );
}
