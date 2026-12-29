import { Route, Routes } from 'react-router';

import HomePage from './pages/public/HomePage';
import ProfilePage from './pages/public/ProfilePage';
import HelpPage from './pages/public/HelpPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/auth/LoginPage';
import OwnerPage from './pages/owner/OwnerPage';
import CashierPage from './pages/cashier/CashierPage';
import KitchenPage from './pages/kitchen/KitchenPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/profil" element={<ProfilePage />} />
      <Route path="/bantuan" element={<HelpPage />} />
      <Route path="/kontak" element={<ContactPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/owner" element={<OwnerPage />} />
      <Route path="/kasir" element={<CashierPage />} />
      <Route path="/dapur" element={<KitchenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
