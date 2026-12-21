export default function SectionHeading({ eyebrow, title, text, align = 'left', as: Tag = 'h2', light = false }) {
  const center = align === 'center';
  return (
    <div className={`mb-10 max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className={`eyebrow ${light ? '!text-gold-light' : ''}`}>{eyebrow}</p>}
      <Tag className={`mt-2 text-3xl font-semibold sm:text-4xl ${light ? '!text-cream' : ''}`}>{title}</Tag>
      {text && <p className={`mt-4 text-lg leading-relaxed ${light ? 'text-cream/85' : 'text-charcoal-soft'}`}>{text}</p>}
    </div>
  );
}
