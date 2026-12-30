import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Chrome,
  ScanSearch,
  Siren,
  Scale,
  MessageSquareHeart,
  Lock,
  ArrowRight,
  EyeOff,
} from 'lucide-react';

export default function RulesPage() {
  const rules = [
    {
      title: '1. Device-Locked Privacy (No Email Needed)',
      desc: 'When you submit a report, Aegis Haven generates a unique Case ID and locks your chat without requiring an email, phone number, or account password.',
    },
    {
      title: '2. Save Your Case ID & Use the Same Browser',
      desc: 'Your recent Case IDs are stored locally on this device for quick 1-click access. Clearing browser data or using Incognito mode will remove your local history, so save your Case ID somewhere private.',
    },
    {
      title: '3. Instant Quick Exit (ESC Key)',
      desc: 'If someone walks into the room while you are using Aegis Haven, press the ESC key on your keyboard or click the red Quick Exit button in the top bar to immediately leave the page.',
    },
    {
      title: '4. Permission-Based Extension Scanning',
      desc: 'The Aegis Firewall Chrome Extension scans only visible chat text in the browser to warn you about OTP leaks, grooming, or manipulation. It does not track IP addresses, passwords, or hidden location data.',
    },
    {
      title: '5. Safe Use of the Photo & Link Scanner',
      desc: 'Do not upload intimate or private personal photos to the Scanner. Use it only for suspicious links, payment slip screenshots, or edited media you want to evaluate for phishing or manipulation cues.',
    },
    {
      title: '6. Responsible SOS & AI Legal Drafts',
      desc: 'Use the Live SOS button only for urgent or high-risk situations. Generated cybercrime complaints are AI-assisted drafts prepared from platform records — always review and complete them with a parent/guardian or legal counsel before official filing.',
    },
  ];

  const features = [
    {
      Icon: Chrome,
      color: 'text-teal-700 bg-teal-50 border-teal-200',
      title: 'Aegis Firewall (Chrome Extension)',
      badge: 'Real-Time Guard',
      desc: 'Monitors external browser chats (Instagram, WhatsApp Web, Telegram Web, Discord, etc.) for outgoing OTP/phone leaks and incoming grooming, secrecy pressure, or threats — showing a live Risk Score banner.',
      link: '/extension',
      cta: 'Setup Extension',
    },
    {
      Icon: EyeOff,
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      title: '1-Click Auto-Fill Evidence Reporting',
      badge: 'Browser → Web',
      desc: 'Clicking "Save Evidence & Report" on the extension banner captures the visible profile name, profile URL, chat URL, timestamp, and flagged messages, then auto-fills the /report form privately via URL hash.',
      link: '/report',
      cta: 'Open Report Page',
    },
    {
      Icon: ScanSearch,
      color: 'text-sky-700 bg-sky-50 border-sky-200',
      title: 'Suspicious Link & Photo Scanner',
      badge: 'Phishing & Deepfake',
      desc: 'Checks URLs passively (without opening them) for typosquatting, homoglyphs, redirects, and risky TLDs. Also inspects uploaded screenshots or photos for manipulation and scam indicators.',
      link: '/scanner',
      cta: 'Launch Scanner',
    },
    {
      Icon: Siren,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      title: 'Live Officer Chat & SOS Alert',
      badge: 'Student ↔ Officer',
      desc: 'Two-way anonymous chat synced in real time with the Officer Portal (/admin). Triggering SOS flags the case as HIGH RISK and triggers a flashing alert banner and audio beep for the officer.',
      link: '/report',
      cta: 'Start Safe Chat',
    },
    {
      Icon: Scale,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      title: 'AI Legal Complaint Generator (PDF)',
      badge: 'Ready-to-File Draft',
      desc: 'Converts your Case ID, incident summary, and chronological chat transcript into a clean, formal 6-section cybercrime complaint draft with Print / Save PDF, Copy, and .txt download options.',
      link: '/report',
      cta: 'View in Report',
    },
    {
      Icon: MessageSquareHeart,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      title: 'AI Safety Companion & Local Vault',
      badge: 'Support & Tools',
      desc: 'Private AI chat for immediate safety guidance, emergency helpline directory, and a local vault — all designed around minimal data collection and youth privacy.',
      link: '/companion',
      cta: 'Open AI Chat',
    },
  ];

  const workflow = [
    {
      step: '01',
      title: 'Detect',
      text: 'Aegis Firewall flags risky outgoing data or incoming grooming/scam messages in real time.',
    },
    {
      step: '02',
      title: 'Capture',
      text: 'With your click, visible profile info, chat URL, and flagged messages auto-fill into /report.',
    },
    {
      step: '03',
      title: 'Alert & Chat',
      text: 'Submit anonymously, chat live with a safety officer, or trigger SOS for immediate attention.',
    },
    {
      step: '04',
      title: 'Act Legally',
      text: 'Generate a formal plain-text or PDF cybercrime complaint draft to review and submit.',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 py-12 px-4 pb-24">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-full border border-teal-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            SAFETY GUIDE, RULES & HOW IT WORKS
          </span>
          <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight">
            How Aegis Haven Protects You
          </h1>
          <p className="text-slate-600 text-sm max-w-2xl leading-relaxed">
            Everything you need to know about our privacy rules, Chrome AI firewall, phishing & photo scanner, live SOS officer chat, and automated cybercrime complaint drafts.
          </p>
        </div>

        {/* End-to-End Workflow */}
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            End-to-End Protection Flow
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {workflow.map((item) => (
              <div
                key={item.step}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2"
              >
                <span className="inline-block font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-teal-400">
                  STEP {item.step}
                </span>
                <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Features Grid */}
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Everything Inside Aegis Haven & Aegis Firewall
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {features.map(({ Icon, color, title, badge, desc, link, cta }) => (
              <div
                key={title}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                      {badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
                </div>
                <Link
                  to={link}
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-600"
                >
                  {cta} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Rules */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-teal-700" />
            <h2 className="text-lg font-extrabold text-slate-900">
              Privacy & Usage Rules
            </h2>
          </div>
          <div className="grid gap-3.5">
            {rules.map((r) => (
              <div
                key={r.title}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1.5"
              >
                <h3 className="font-bold text-slate-900 text-sm">{r.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}