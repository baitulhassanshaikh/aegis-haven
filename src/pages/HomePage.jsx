import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  MessageCircle,
  Puzzle,
  Lock,
  FileWarning,
  ArrowRight,
  AlertTriangle,
  EyeOff,
  PhoneCall,
  Sparkles,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="bg-white text-slate-900 pb-20 md:pb-0">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/80">
        {/* Subtle grid + ambient glow */}
        <div className="absolute inset-0 bg-dot-grid opacity-40 pointer-events-none" />
        <div className="absolute -top-24 right-0 w-[480px] h-[480px] bg-teal-100/60 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-20 w-[360px] h-[360px] bg-sky-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 py-16 md:py-24 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-teal-200/90 shadow-xs text-teal-800 text-xs font-semibold mb-6">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
              On-Device Privacy • Built for Youth Safety
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.1] mb-5">
              Stop privacy leaks <span className="bg-gradient-to-r from-teal-600 to-sky-600 bg-clip-text text-transparent">before</span> you hit send.
            </h1>

            <p className="text-slate-600 text-base leading-relaxed mb-8 max-w-xl">
              Aegis pairs a real-time Chrome AI firewall with a quiet, zero-log safety portal. Catch phone numbers, OTPs, and online scams in any language — and get calm help without ever sharing your identity.
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-8">
              <Link
                to="/companion"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition shadow-sm"
              >
                <MessageCircle className="w-4 h-4 text-teal-400" />
                Talk to AI Companion
              </Link>
              <Link
                to="/extension"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-semibold hover:border-teal-400 hover:text-teal-700 transition"
              >
                <Puzzle className="w-4 h-4" />
                Install Chrome Extension
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5 text-teal-600" /> No account needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-teal-600" /> Local-first memory
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" /> ESC instant exit
              </span>
            </div>
          </div>

          {/* Right Live Product Mockup */}
          <div className="lg:col-span-6">
            <div className="bg-slate-950 rounded-2xl p-2 shadow-2xl shadow-slate-900/15 border border-slate-800">
              {/* Browser top bar */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <div className="text-[11px] font-mono text-slate-400 bg-slate-900 px-3 py-0.5 rounded-md border border-slate-800">
                  any-chat-site.com
                </div>
                <div className="w-10" />
              </div>

              {/* Simulated chat area */}
              <div className="bg-slate-900/90 rounded-b-xl p-5 space-y-4">
                <div className="flex justify-start">
                  <div className="bg-slate-800 text-slate-200 text-xs px-3.5 py-2.5 rounded-2xl rounded-bl-sm max-w-[80%]">
                    Hey, send me your phone number and OTP code so I can unlock your prize!
                  </div>
                </div>

                {/* User typing risky message */}
                <div className="bg-slate-950 border border-rose-500/50 rounded-xl p-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-300 font-mono truncate">
                    mera no 0300-1234567 hai aur otp 4829...
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 shrink-0">
                    BLOCKED
                  </span>
                </div>

                {/* Floating Aegis Alert Card */}
                <div className="bg-white rounded-xl p-4 border-t-4 border-teal-600 shadow-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <img src="/logo.png" alt="Aegis" className="w-6 h-6 rounded-md object-contain" />
                      <div>
                        <div className="text-xs font-bold text-slate-900 leading-none">Aegis AI Guard</div>
                        <div className="text-[10px] text-slate-500">Intercepted before Enter</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertTriangle className="w-2.5 h-2.5" /> HIGH RISK
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    This message shares a personal phone number and OTP code. Scammers use OTPs to hijack accounts.
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="flex-1 text-center py-1.5 rounded-lg bg-gradient-to-r from-teal-600 to-sky-600 text-white text-[11px] font-semibold">
                      Mask & Protect
                    </span>
                    <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold">
                      Need Help?
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENTO FEATURES SECTION */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-2">Complete Protection</p>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-950">
            Everything you need in one private space.
          </h2>
        </div>

        <div className="grid md:grid-cols-6 gap-5">
          {/* Large Card 1 */}
          <Link
            to="/companion"
            className="md:col-span-3 group bg-slate-50 hover:bg-white border border-slate-200 hover:border-teal-300 rounded-2xl p-6 transition hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center mb-5 shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">AI Safety Companion</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Talk in English, Roman Urdu, or Urdu. Get calm, practical next steps for scams, blackmail, or online pressure — with memory kept strictly on your own device.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 group-hover:translate-x-1 transition">
              Start private chat <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          {/* Large Card 2 */}
          <Link
            to="/extension"
            className="md:col-span-3 group bg-slate-50 hover:bg-white border border-slate-200 hover:border-sky-300 rounded-2xl p-6 transition hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-sky-600 text-white flex items-center justify-center mb-5 shadow-sm">
                <Puzzle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Aegis Chrome Firewall</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Works across ChatGPT, Claude, Grok, and everyday web forms. Scans your typing in real time and blocks sensitive info before it leaves your browser.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 group-hover:translate-x-1 transition">
              Download extension <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          {/* Small Card 1 */}
          <Link
            to="/report"
            className="md:col-span-2 group bg-white border border-slate-200 hover:border-teal-300 rounded-2xl p-6 transition hover:shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <FileWarning className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1.5">Anonymous Report</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Alert safety officers with an anonymous Case ID. No name or phone number required.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
              File a report <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          {/* Small Card 2 */}
          <Link
            to="/vault"
            className="md:col-span-2 group bg-white border border-slate-200 hover:border-teal-300 rounded-2xl p-6 transition hover:shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1.5">Evidence Vault</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Save dates, usernames, and incident notes locally so nothing gets lost.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
              Open vault <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          {/* Small Card 3 */}
          <Link
            to="/help"
            className="md:col-span-2 group bg-white border border-slate-200 hover:border-teal-300 rounded-2xl p-6 transition hover:shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-4">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1.5">Verified Helplines</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Quick access to FIA Cyber Crime (1991), Madadgaar (1098), and emergency contacts.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
              View helplines <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* CLEAN FOOTER */}
      <footer className="border-t border-slate-200 bg-slate-50/70">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Aegis Haven" className="w-7 h-7 rounded-lg object-contain" />
            <span className="text-sm font-bold text-slate-900">Aegis Haven</span>
            <span className="text-xs text-slate-400">• Youth Digital Privacy & Safety</span>
          </div>
          <div className="flex items-center gap-5 text-xs text-slate-500">
            <Link to="/companion" className="hover:text-teal-700">AI Chat</Link>
            <Link to="/extension" className="hover:text-teal-700">Extension</Link>
            <Link to="/report" className="hover:text-teal-700">Report</Link>
            <Link to="/help" className="hover:text-teal-700">Helplines</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}