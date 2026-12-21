import { Loader2, Inbox, AlertTriangle } from 'lucide-react';

export const Loading = ({ label = 'Loading...' }) => (
  <div role="status" className="flex items-center justify-center gap-3 py-16 text-charcoal-soft">
    <Loader2 className="animate-spin" size={22} aria-hidden="true" /> {label}
  </div>
);

export const EmptyState = ({ title = 'Nothing to show yet', text, children }) => (
  <div className="mx-auto max-w-md py-14 text-center">
    <Inbox className="mx-auto text-sand-dark" size={40} aria-hidden="true" />
    <h3 className="mt-3 text-xl font-semibold">{title}</h3>
    {text && <p className="mt-2 text-charcoal-soft">{text}</p>}
    {children && <div className="mt-5">{children}</div>}
  </div>
);

export const ErrorState = ({ message = 'Something went wrong.', onRetry }) => (
  <div role="alert" className="mx-auto max-w-md py-14 text-center">
    <AlertTriangle className="mx-auto text-red-700" size={40} aria-hidden="true" />
    <p className="mt-3 text-charcoal-soft">{message}</p>
    {onRetry && <button type="button" onClick={onRetry} className="btn btn-outline btn-sm mt-5">Try again</button>}
  </div>
);

export const Alert = ({ type = 'error', children }) => (
  <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-md border px-4 py-3 text-sm ${type === 'error' ? 'border-red-300 bg-red-50 text-red-800' : type === 'success' ? 'border-forest-300 bg-forest-50 text-forest-800' : 'border-gold-light bg-gold-light/15 text-forest-900'}`}>
    {children}
  </div>
);
