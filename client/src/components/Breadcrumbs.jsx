import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-cream/85">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li><Link to="/" className="underline-offset-4 hover:underline">Home</Link></li>
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-1.5">
            <ChevronRight size={14} aria-hidden="true" />
            {i === items.length - 1 ? <span aria-current="page" className="font-semibold text-cream">{it.name}</span> : <Link to={it.path} className="underline-offset-4 hover:underline">{it.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
