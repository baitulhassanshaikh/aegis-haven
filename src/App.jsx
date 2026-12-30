import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import CompanionPage from './pages/CompanionPage';
import ScannerPage from './pages/ScannerPage';
import ExtensionPage from './pages/ExtensionPage';
import ReportPage from './pages/ReportPage';
import RulesPage from './pages/RulesPage';
import VaultPage from './pages/VaultPage';
import HelpPage from './pages/HelpPage';
import AdminPage from './pages/AdminPage';

function AppLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {!isAdmin && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/companion" element={<CompanionPage />} />
        <Route path="/scanner" element={<ScannerPage />} />
        <Route path="/extension" element={<ExtensionPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/rules" element={<RulesPage />} />
        <Route path="/vault" element={<VaultPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}