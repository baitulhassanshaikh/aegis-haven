import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();

  const quickExit = () => {
    window.location.replace('https://www.google.com');
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') quickExit();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/companion', label: 'AI Chat' },
    { to: '/scanner', label: 'Scanner' },
    { to: '/extension', label: 'Extension' },
    { to: '/report', label: 'Report' },
    { to: '/rules', label: 'Rules' },
    { to: '/vault', label: 'Vault' },
    { to: '/help', label: 'Helplines' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img src="/logo.png" alt="Aegis Haven" className="w-8 h-8 rounded-lg" />
          <div className="leading-tight">
            <p className="font-extrabold text-slate-900 text-sm">Aegis Haven</p>
            <p className="text-[11px] text-slate-500">Youth Privacy & Safety</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-teal-50 text-teal-700 border border-teal-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap transition"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-teal-400" />
            Officer Portal
          </Link>
          <button
            onClick={quickExit}
            className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold whitespace-nowrap shadow-sm transition cursor-pointer"
          >
            Quick Exit (ESC)
          </button>
        </div>
      </div>
    </header>
  );
}