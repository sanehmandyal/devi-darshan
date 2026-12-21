import { Link } from 'react-router-dom';
import { useSeo } from '../hooks/useSeo';

export default function NotFound() {
  useSeo({ pageKey: 'notfound', title: 'Page not found | Devi Darshan Taxi Service', description: 'The page you are looking for could not be found.', noindex: true });
  return (
    <section className="flex min-h-[70vh] items-center bg-cream pt-24">
      <div className="container-x text-center">
        <p className="eyebrow">Error 404</p>
        <h1 className="mt-3 text-5xl font-semibold">This road leads nowhere</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-charcoal-soft">The page you are looking for does not exist or has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-primary">Back to home</Link>
          <Link to="/book-taxi" className="btn btn-outline">Book a taxi</Link>
        </div>
      </div>
    </section>
  );
}
