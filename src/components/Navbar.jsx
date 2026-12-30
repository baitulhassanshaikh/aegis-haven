import { useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Home, MessageCircle, FileWarning, Lock, PhoneCall, Puzzle, LogOut } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/companion', label: 'AI Chat', icon: MessageCircle },
  { to: '/extension', label: 'Extension', icon: Puzzle },
  { to: '/report', label: 'Report', icon: FileWarning },
  { to: '/vault', label: 'Vault', icon: Lock },
  { to: '/help', label: 'Helplines', icon: PhoneCall },
];

export default function Navbar() {
  const quickExit = () => window.location.replace('https://classroom.google.com');

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') quickExit(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo.png" alt="Aegis Haven" className="w-9 h-9 rounded-xl object-contain" />
            <div>
              <div className="text-sm font-bold text-slate-900 leading-tight">Aegis Haven</div>
              <div className="text-[11px] text-slate-500">Youth Privacy & Safety</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                    isActive
                      ? 'bg-teal-50 text-teal-700 border border-teal-200/80'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={quickExit}
            title="Press ESC anytime to leave immediately"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Quick Exit (ESC)
          </button>
        </div>
      </header>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex justify-around py-1.5 px-1">
        {NAV_LINKS.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                isActive ? 'text-teal-700' : 'text-slate-500'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}