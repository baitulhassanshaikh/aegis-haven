import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-14 space-y-16">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-teal-500" />
            On-Device Privacy • Built for Youth Safety
          </span>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Stop privacy leaks{' '}
            <span className="text-teal-600">before</span> you hit send.
          </h1>

          <p className="text-slate-600 text-base leading-relaxed">
            Real-time Chrome AI firewall paired with zero-email, device-locked anonymous reporting. Catch phone numbers, OTP codes, and online scams in any language — and get calm help without ever sharing your identity.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/companion"
              className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition shadow-sm"
            >
              Talk to AI Companion
            </Link>
            <Link
              to="/extension"
              className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 text-sm font-bold transition"
            >
              Install Chrome Extension
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-slate-500">
            <span>No account or email needed</span>
            <span>•</span>
            <span>32-char Device-Locked cases</span>
            <span>•</span>
            <span>ESC instant exit</span>
          </div>
        </div>

        {/* Right Side Live Firewall Preview (100% English) */}
        <div className="lg:col-span-6">
          <div className="bg-slate-950 rounded-2xl p-5 shadow-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="px-3 py-1 rounded-md bg-slate-900 text-slate-400 text-xs font-mono">
                any-chat-site.com
              </span>
              <div className="w-10" />
            </div>

            <div className="bg-slate-900 text-slate-200 text-xs p-3.5 rounded-xl max-w-[85%]">
              Hey, send me your phone number and OTP code so I can unlock your prize!
            </div>

            <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-3.5 flex items-center justify-between gap-3">
              <p className="text-rose-200 text-xs font-mono">
                My phone number is 555-0192 and my OTP code is 4829...
              </p>
              <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold shrink-0">
                BLOCKED
              </span>
            </div>

            <div className="bg-white rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src="/logo.png" alt="Aegis" className="w-6 h-6 rounded" />
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">Aegis AI Guard</p>
                    <p className="text-[10px] text-slate-500">Intercepted before Enter</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-bold rounded border border-rose-200">
                  HIGH RISK
                </span>
              </div>

              <p className="text-xs text-slate-600">
                This message shares a personal phone number and OTP code. Scammers use OTPs to hijack accounts.
              </p>

              <div className="flex gap-2">
                <span className="flex-1 text-center py-2 rounded-lg bg-teal-600 text-white text-xs font-bold">
                  Mask & Protect
                </span>
                <Link
                  to="/report"
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  Need Help?
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="grid md:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <h2 className="font-bold text-slate-900">Real-Time Chrome Firewall</h2>
          <p className="text-sm text-slate-600">
            Blocks OTPs, phone numbers, and abusive language before your message leaves the browser.
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <h2 className="font-bold text-slate-900">Device-Locked Reporting</h2>
          <p className="text-sm text-slate-600">
            Zero email required. Every report gets a unique 7-character ID locked silently to your browser.
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <h2 className="font-bold text-slate-900">Multilingual AI Companion</h2>
          <p className="text-sm text-slate-600">
            Starts in clear English and automatically replies in whatever language you feel comfortable writing in.
          </p>
        </div>
      </section>
    </div>
  );
}