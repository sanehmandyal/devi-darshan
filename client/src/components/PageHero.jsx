import Breadcrumbs from './Breadcrumbs';
import MountainScene from './MountainScene';

export default function PageHero({ title, text, crumbs, variant = 'valley' }) {
  return (
    <section className="relative isolate overflow-hidden bg-forest-800 pb-14 pt-32 sm:pb-20 sm:pt-40">
      <MountainScene variant={variant} className="absolute inset-0 -z-10 h-full w-full opacity-25" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-forest-900/85 via-forest-800/80 to-forest-800/95" />
      <div className="container-x">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold !text-cream sm:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-cream/85">{text}</p>}
      </div>
    </section>
  );
}
