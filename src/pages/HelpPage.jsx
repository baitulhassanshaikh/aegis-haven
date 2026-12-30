import { PhoneCall, ShieldCheck, CheckCircle2 } from 'lucide-react';

const HELPLINES = [
  { name: 'FIA Cyber Crime Wing (Pakistan)', number: '1991', desc: 'Online blackmail, harassment, hacking, and financial scams.' },
  { name: 'Madadgaar National Helpline', number: '1098', desc: 'Confidential child & youth protection and immediate support.' },
  { name: 'Emergency Police / Rescue', number: '15 / 1122', desc: 'Call immediately if you are in physical danger.' },
];

const STEPS = [
  'Do not pay money, send gift cards, or share OTP codes.',
  'Take clear screenshots of chats, profiles, and threats before blocking.',
  'Tell a parent, older sibling, or trusted teacher right away.',
  'Press ESC anytime on Aegis Haven to exit to Google Classroom immediately.',
];

export default function HelpPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 py-10 px-4 pb-24">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Verified Helplines</h1>
          <p className="text-sm text-slate-600 mt-1">Free, official support numbers you can reach out to anytime.</p>
        </div>

        <div className="space-y-3.5">
          {HELPLINES.map((h) => (
            <div key={h.number} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
              <div>
                <h2 className="text-sm font-bold text-slate-900">{h.name}</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{h.desc}</p>
              </div>
              <div className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 font-extrabold text-sm shrink-0">
                <PhoneCall className="w-4 h-4" /> {h.number}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <ShieldCheck className="w-4 h-4 text-teal-600" /> Immediate Safety Checklist
          </h2>
          <ul className="space-y-2.5">
            {STEPS.map((s) => (
              <li key={s} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}