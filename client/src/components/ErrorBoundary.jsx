import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error) { console.error('UI error:', error); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role="alert" className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-3 text-charcoal-soft">Please refresh the page. If the problem continues, call us on +91 99539 36573.</p>
        <button type="button" className="btn btn-primary mt-6" onClick={() => window.location.reload()}>Refresh</button>
      </div>
    );
  }
}
