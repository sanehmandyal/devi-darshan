import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import { Loading } from './components/States';

// Public pages other than Home and the whole admin area are code-split.
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Cars = lazy(() => import('./pages/Cars'));
const VehicleDetail = lazy(() => import('./pages/VehicleDetail'));
const Destinations = lazy(() => import('./pages/Destinations'));
const Booking = lazy(() => import('./pages/Booking'));
const Contact = lazy(() => import('./pages/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/Terms'));
const AdminRoot = lazy(() => import('./admin/AdminRoot'));

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/admin/*" element={<AdminRoot />} />
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="cars" element={<Cars />} />
          <Route path="cars/:slug" element={<VehicleDetail />} />
          <Route path="pilgrimage-tours" element={<Navigate to="/destinations" replace />} />
          <Route path="destinations" element={<Destinations />} />
          <Route path="book-taxi" element={<Booking />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-and-conditions" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
