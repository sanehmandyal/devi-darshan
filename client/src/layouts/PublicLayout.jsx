import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import FloatingContact from '../components/FloatingContact';
import ScrollToTop from '../components/ScrollToTop';

export default function PublicLayout() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none"><Outlet /></main>
      <Footer />
      <FloatingContact />
    </>
  );
}
