export default function RulesPage() {
  const rules = [
    {
      title: '1. Device-Locked Privacy (No Email Needed)',
      desc: 'When you submit a report, Aegis Haven generates a unique 7-character Case ID and silently locks it to your current browser using a 32-character encrypted device token. Even if someone steals your Case ID, they cannot open your chat from another device.',
    },
    {
      title: '2. Always Use the Same Device & Browser',
      desc: 'Because your secret key is stored locally on your device for maximum privacy, always return using the same browser to continue your officer chat. Clearing browser data or using Incognito mode will erase your local key.',
    },
    {
      title: '3. Save Your Case ID Before Entering Chat',
      desc: 'Right after submitting a report, you must save your Case ID (via WhatsApp, file download, or copy) before the live chat unlocks. Keep it somewhere private.',
    },
    {
      title: '4. Instant Quick Exit (ESC Key)',
      desc: 'If someone walks into the room while you are using Aegis Haven, press the ESC key on your keyboard or click the red Quick Exit button in the top bar to immediately leave the page.',
    },
    {
      title: '5. Real-Time Browser Protection',
      desc: 'Install the Aegis Chrome Extension to automatically block OTPs, phone numbers, and risky messages on external chat sites before you hit send.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-2">
        <span className="inline-block px-3 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-full border border-teal-200">
          SAFETY GUIDE & RULES
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900">
          How Aegis Haven Protects You
        </h1>
        <p className="text-slate-600 text-sm">
          Read these quick rules to understand how our zero-email, device-locked safety system keeps your identity and chats completely private.
        </p>
      </div>

      <div className="grid gap-4">
        {rules.map((r) => (
          <div
            key={r.title}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1.5"
          >
            <h2 className="font-bold text-slate-900 text-base">{r.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}