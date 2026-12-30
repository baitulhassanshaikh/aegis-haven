import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import CompanionPage from './pages/CompanionPage';
import ExtensionPage from './pages/ExtensionPage';
import ReportPage from './pages/ReportPage';
import VaultPage from './pages/VaultPage';
import HelpPage from './pages/HelpPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/companion" element={<CompanionPage />} />
            <Route path="/extension" element={<ExtensionPage />} />
            <Route path="/report" element={<ReportPage />} />
            <Route path="/vault" element={<VaultPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}