import { Download, ShieldCheck, Globe, CheckCircle2, Lock, Sparkles } from 'lucide-react';

const STEPS = [
  { title: 'Download & Unzip', desc: 'Click the download button above and extract the aegis-firewall.zip folder.' },
  { title: 'Open Chrome Extensions', desc: 'Type chrome://extensions in your Chrome address bar and press Enter.' },
  { title: 'Enable Developer Mode', desc: 'Toggle ON the "Developer mode" switch in the top-right corner.' },
  { title: 'Load Unpacked', desc: 'Click "Load unpacked" and select the extracted aegis-firewall folder.' },
];

export default function ExtensionPage() {
  return (
    <div className="relative bg-white min-h-[calc(100vh-4rem)] pb-24 md:pb-16">
      <div className="border-b border-slate-200/80 bg-slate-50/60">
        <div className="max-w-4xl mx-auto px-4 py-12 md:py-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-teal-200 text-teal-800 text-xs font-semibold mb-5">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            Manifest V3 • Works on ChatGPT, Claude, Grok & All Sites
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 mb-3">
                Aegis Firewall for Chrome
              </h1>
              <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                Real-time AI privacy guard that scans your messages as you type and blocks phone numbers, OTPs, addresses, and scams before you press Enter.
              </p>
            </div>

            <a
              href="/aegis-firewall.zip"
              download="aegis-firewall.zip"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition shadow-sm shrink-0"
            >
              <Download className="w-4 h-4 text-teal-400" />
              Download Extension (.zip)
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
        {/* 4-Step Install Grid */}
        <div>
          <h2 className="text-base font-bold text-slate-950 flex items-center gap-2 mb-5">
            <Globe className="w-4 h-4 text-teal-600" />
            Install in 30 seconds
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {STEPS.map((step, i) => (
              <div key={step.title} className="bg-slate-50/80 border border-slate-200 rounded-2xl p-5">
                <div className="w-7 h-7 rounded-lg bg-teal-600 text-white text-xs font-bold flex items-center justify-center mb-3">
                  {i + 1}
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Highlights */}
        <div className="bg-slate-950 text-white rounded-2xl p-6 md:p-8 grid sm:grid-cols-3 gap-6">
          {[
            { icon: ShieldCheck, title: 'Zero Tracking', desc: 'Never logs your browsing history or personal chats.' },
            { icon: Lock, title: 'Language-Agnostic', desc: 'Understands English, Roman Urdu, Urdu & typos.' },
            { icon: CheckCircle2, title: 'Instant Masking', desc: 'Hides sensitive details with one click before sending.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title}>
              <Icon className="w-5 h-5 text-teal-400 mb-2.5" />
              <div className="text-sm font-bold mb-1">{title}</div>
              <div className="text-xs text-slate-400 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}