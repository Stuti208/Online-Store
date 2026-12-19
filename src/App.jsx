import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import { BagProvider } from './context/BagContext';
import Bag from './pages/Bag';
import ProductListing from './pages/ProductListing';
import Coupons from './pages/Coupons';
import Checkout from './pages/Checkout';
import Success from './pages/Success';

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <BagProvider>
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-8">
        <Routes>
          <Route path="/" element={<ProductListing />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<Success />} />
        </Routes>
      </main>
      <Footer />
    </BagProvider>
  );
}
