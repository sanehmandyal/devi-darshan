import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi } from '../services/api';
import { useSeo, siteOrigin } from '../hooks/useSeo';
import { useSite } from '../context/SiteContext';
import { breadcrumbSchema, faqSchema, webPageSchema } from '../utils/schema';
import PageHero from '../components/PageHero';
import ImageSlot from '../components/ImageSlot';
import FaqList from '../components/FaqList';
import { Loading } from '../components/States';
import NotFound from './NotFound';

export default function CustomPage() {
  const { slug } = useParams();
  const { settings } = useSite();
  const [page, setPage] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    publicApi
      .page(slug)
      .then((d) => {
        if (!cancelled) {
          setPage(d.data);
          setStatus('ok');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('notfound');
      });
    return () => { cancelled = true; };
  }, [slug]);

  const origin = siteOrigin(settings);
  const url = `${origin}/p/${slug}`;
  const ld = page
    ? [
        webPageSchema({ title: page.seo?.title || page.title, description: page.seo?.description || page.geoSummary, url, origin }),
        breadcrumbSchema([{ name: 'Home', path: '/' }, { name: page.title, path: `/p/${page.slug}` }], origin),
        ...(page.faqs?.length ? [faqSchema(page.faqs)] : []),
      ]
    : undefined;

  useSeo({
    pageKey: 'custom',
    title: page?.seo?.title || (page ? `${page.title} | ${settings.business.name}` : undefined),
    description: page?.seo?.description || page?.geoSummary || '',
    jsonLd: ld,
  });

  if (status === 'loading') return <Loading />;
  if (status === 'notfound' || !page) return <NotFound />;

  const sections = (page.sections || []).filter((s) => s.visible).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <>
      <PageHero title={page.title} text={page.geoSummary || ''} crumbs={[{ name: page.title, path: `/p/${page.slug}` }]} />
      <div className="divide-y divide-sand-dark/50">
        {sections.map((s) => (
          <section key={s.id} className="section">
            <div className={`container-x ${s.layout === 'centered' ? 'max-w-3xl text-center' : 'grid items-center gap-10 lg:grid-cols-2'}`}>
              {s.image?.url && s.layout !== 'centered' && (
                <div className={s.layout === 'split-right' ? 'lg:order-2' : ''}>
                  <ImageSlot src={s.image.url} alt={s.image.alt || s.heading} className="aspect-[16/10] rounded-2xl shadow-lg" />
                </div>
              )}
              <div>
                {s.heading && <h2 className="text-3xl font-semibold">{s.heading}</h2>}
                {s.subheading && <p className="mt-2 text-lg text-charcoal-soft">{s.subheading}</p>}
                {s.image?.url && s.layout === 'centered' && (
                  <ImageSlot src={s.image.url} alt={s.image.alt || s.heading} className="mx-auto mt-6 aspect-[16/9] max-w-2xl rounded-2xl shadow-lg" />
                )}
                {s.bodyHtml && (
                  <div
                    className="prose-plain mt-4 [&_h2]:mt-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:text-xl [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: s.bodyHtml }}
                  />
                )}
                {s.ctaLabel && s.ctaLink && (
                  <div className="mt-6">
                    <Link to={s.ctaLink} className="btn btn-primary">{s.ctaLabel}</Link>
                  </div>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>
      {page.faqs?.length > 0 && (
        <section className="section bg-cream">
          <div className="container-x max-w-4xl">
            <h2 className="mb-6 text-3xl font-semibold">Frequently asked questions</h2>
            <FaqList faqs={page.faqs} />
          </div>
        </section>
      )}
    </>
  );
}
