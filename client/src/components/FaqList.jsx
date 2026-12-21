import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqList({ faqs }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-sand-dark/70 border-y border-sand-dark/70">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f._id || i}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)} className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left font-sans text-lg font-semibold text-forest-800">
                {f.question}
                <ChevronDown size={20} aria-hidden="true" className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
            </h3>
            <div id={`faq-${i}`} hidden={!isOpen} className="pb-5 pr-8 leading-relaxed text-charcoal-soft">{f.answer}</div>
          </div>
        );
      })}
    </div>
  );
}
