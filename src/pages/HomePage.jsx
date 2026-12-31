import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Lock, MessageSquareHeart, Globe, FileText, ScanSearch } from 'lucide-react';

export default function HomePage() {
  const pillars = [
    {
      icon: Globe,
      title: 'Live Browser Firewall',
      desc: 'Catches phone numbers, OTPs, bullying, and grooming inside DMs before a message is sent.',
      to: '/extension',
      cta: 'Get Extension',
    },
    {
      icon: Lock,
      title: 'Zero-Email Reporting',
      desc: 'File an anonymous report in seconds. Your Case ID stays locked to your device—no account required.',
      to: '/report',
      cta: 'File Report',
    },
    {
      icon: ScanSearch,
      title: 'Link & Photo Scanner',
      desc: 'Check suspicious URLs passively and inspect screenshots or payment slips for scam indicators.',
      to: '/scanner',
      cta: 'Open Scanner',
    },
    {
      icon: MessageSquareHeart,
      title: 'Private AI Companion',
      desc: 'Talk through what happened in English, Urdu, or Roman Urdu and get calm, practical next steps.',
      to: '/companion',
      cta: 'Start Chat',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 flex flex-col">
      <main className="max-w-6xl mx-auto px-6 py-16 md:py-24 space-y-24 flex-1">
        {/* Clean Editorial Hero */}
        <section className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200 text-zinc-700 text-xs font-semibold shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              Privacy-First Youth Safety Platform
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 leading-[1.08]">
              Catch online threats{' '}
              <span className="text-teal-700">before</span> they turn into harm.
            </h1>

            <p className="text-zinc-600 text-base sm:text-lg leading-relaxed max-w-xl">
              Aegis Haven pairs a real-time Chrome firewall with anonymous, device-locked reporting—so teens can block scams, save evidence, and get help without giving up their privacy.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/extension"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition"
              >
                Install Chrome Firewall <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/report"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 text-sm font-semibold transition"
              >
                File Anonymous Report
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-zinc-500 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> Zero signup or email
              </span>
              <span>•</span>
              <span>Press ESC anytime to quick-exit</span>
              <span>•</span>
              <span>English, Urdu & Roman Urdu</span>
            </div>
          </div>

          {/* Crisp Light Preview Card (No heavy dark box) */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <span className="text-xs font-semibold text-zinc-500">Live DM Protection</span>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                  BLOCKED • 85% RISK
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="bg-zinc-100 text-zinc-700 text-xs p-3 rounded-xl max-w-[88%]">
                  "Send your phone number and OTP right now or I'll post your photos."
                </div>
                <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <img src="/logo.png" alt="Aegis" className="w-5 h-5 rounded" />
                    <span className="text-xs font-bold text-zinc-900">Aegis Firewall Alert</span>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Blackmail & OTP scam pattern detected. Do not reply or send personal info.
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Link
                      to="/report"
                      className="flex-1 text-center py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold transition"
                    >
                      Save Evidence & Report
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Modules Grid */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
                Built for real situations
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                Every tool works together—from catching a risky DM to generating a formal complaint.
              </p>
            </div>
            <Link to="/rules" className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1">
              Read privacy rules <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pillars.map(({ icon: Icon, title, desc, to, cta }) => (
              <Link
                key={title}
                to={to}
                className="group bg-white border border-zinc-200 hover:border-teal-600/50 rounded-2xl p-5 flex flex-col justify-between gap-5 transition shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 group-hover:bg-teal-50 text-zinc-800 group-hover:text-teal-700 flex items-center justify-center transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-zinc-950 text-sm">{title}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">{desc}</p>
                </div>
                <span className="text-xs font-semibold text-teal-700 inline-flex items-center gap-1">
                  {cta} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Bottom Quiet CTA Strip */}
        <section className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-950 text-sm">Need a formal cybercrime complaint draft?</h3>
              <p className="text-xs text-zinc-600 mt-0.5">
                Submit an anonymous report and generate a clean, printable PDF complaint directly from your chat evidence.
              </p>
            </div>
          </div>
          <Link
            to="/report"
            className="px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold shrink-0 transition"
          >
            Open Report Portal
          </Link>
        </section>
      </main>

      <footer className="bg-white border-t border-zinc-200">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Aegis Haven" className="w-6 h-6 rounded" />
            <span className="font-bold text-zinc-900 text-sm">Aegis Haven</span>
            <span className="text-xs text-zinc-400">• Zero tracking, zero ads</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-600">
            <Link to="/rules" className="hover:text-zinc-950">Rules</Link>
            <Link to="/vault" className="hover:text-zinc-950">Vault</Link>
            <Link to="/help" className="hover:text-zinc-950">Helplines</Link>
            <Link to="/admin" className="hover:text-zinc-950">Officer Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}