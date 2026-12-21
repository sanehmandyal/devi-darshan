import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import AdminLayout from './AdminLayout';
import { Loading } from '../components/States';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Bookings = lazy(() => import('./pages/Bookings'));
const Enquiries = lazy(() => import('./pages/Enquiries'));
const ServicesAdmin = lazy(() => import('./pages/ManageServices'));
const VehiclesAdmin = lazy(() => import('./pages/ManageVehicles'));
const DestinationsAdmin = lazy(() => import('./pages/ManageDestinations'));
const FaqsAdmin = lazy(() => import('./pages/ManageFaqs'));
const Content = lazy(() => import('./pages/Content'));
const MediaLibrary = lazy(() => import('./pages/MediaLibrary'));
const ManagePages = lazy(() => import('./pages/ManagePages'));
const ManageTestimonials = lazy(() => import('./pages/ManageTestimonials'));
const ManageUsers = lazy(() => import('./pages/ManageUsers'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

export default function AdminRoot() {
  return (
    <AuthProvider>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="services" element={<ServicesAdmin />} />
            <Route path="vehicles" element={<VehiclesAdmin />} />
            <Route path="destinations" element={<DestinationsAdmin />} />
            <Route path="faqs" element={<FaqsAdmin />} />
            <Route path="pages" element={<ManagePages />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="testimonials" element={<ManageTestimonials />} />
            <Route path="content" element={<Content />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Dashboard />} />
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
