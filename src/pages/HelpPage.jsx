import { useState, useEffect } from 'react';

const HELPLINES_DB = {
  Pakistan: [
    {
      name: 'FIA Cyber Crime Wing',
      desc: 'Online blackmail, harassment, hacking, and financial scams.',
      number: '1991',
      coverage: 'All Cities (Karachi, Lahore, Islamabad, Hyderabad, Peshawar, Quetta)',
    },
    {
      name: 'Madadgaar National Helpline',
      desc: 'Confidential child & youth protection and immediate support.',
      number: '1098',
      coverage: 'Nationwide',
    },
    {
      name: 'Emergency Police / Rescue',
      desc: 'Call immediately if you are in physical danger.',
      number: '15',
      display: '15 / 1122',
      coverage: 'Nationwide',
    },
  ],
  'United States': [
    {
      name: 'CyberTipline (NCMEC)',
      desc: 'Report online exploitation, sextortion, and youth cyber threats.',
      number: '18008435678',
      display: '1-800-843-5678',
      coverage: 'All States & Cities',
    },
    {
      name: 'Crisis Text Line / 988 Lifeline',
      desc: 'Free 24/7 confidential support for youth in distress.',
      number: '988',
      coverage: 'Nationwide',
    },
    {
      name: 'Emergency Services',
      desc: 'Immediate police, fire, or medical danger.',
      number: '911',
      coverage: 'Nationwide',
    },
  ],
  'United Kingdom': [
    {
      name: 'Childline UK',
      desc: 'Free, private and confidential support for anyone under 19.',
      number: '08001111',
      display: '0800 1111',
      coverage: 'England, Scotland, Wales & NI',
    },
    {
      name: 'Action Fraud (Cyber Crime)',
      desc: 'Report online scams, OTP fraud, and identity theft.',
      number: '03001232040',
      display: '0300 123 2040',
      coverage: 'Nationwide',
    },
    {
      name: 'Emergency Police',
      desc: 'Call immediately if you are in physical danger.',
      number: '999',
      coverage: 'Nationwide',
    },
  ],
  India: [
    {
      name: 'National Cyber Crime Helpline',
      desc: 'Report cyberbullying, online blackmail, and UPI/OTP scams.',
      number: '1930',
      coverage: 'All States & Cities',
    },
    {
      name: 'CHILDLINE India',
      desc: '24/7 emergency phone outreach for youth protection.',
      number: '1098',
      coverage: 'Nationwide',
    },
    {
      name: 'National Emergency Number',
      desc: 'Police, ambulance, and immediate physical safety.',
      number: '112',
      coverage: 'Nationwide',
    },
  ],
  Canada: [
    {
      name: 'Kids Help Phone',
      desc: '24/7 confidential e-mental health and safety support for youth.',
      number: '18006686868',
      display: '1-800-668-6868',
      coverage: 'All Provinces & Cities',
    },
    {
      name: 'Canadian Anti-Fraud Centre',
      desc: 'Report online scams, phishing, and extortion.',
      number: '18884958501',
      display: '1-888-495-8501',
      coverage: 'Nationwide',
    },
    {
      name: 'Emergency Services',
      desc: 'Immediate police or physical danger.',
      number: '911',
      coverage: 'Nationwide',
    },
  ],
  'United Arab Emirates': [
    {
      name: 'eCrime / Cyber Crime Support',
      desc: 'Report online blackmail, scams, and digital harassment.',
      number: '901',
      coverage: 'Dubai, Abu Dhabi, Sharjah & All Emirates',
    },
    {
      name: 'Child Protection Centre (MOI)',
      desc: 'Confidential youth safety and protection helpline.',
      number: '116111',
      coverage: 'Nationwide',
    },
    {
      name: 'Emergency Police',
      desc: 'Immediate physical danger.',
      number: '999',
      coverage: 'Nationwide',
    },
  ],
  Australia: [
    {
      name: 'Kids Helpline',
      desc: 'Free, private 24/7 phone and online counseling for ages 5–25.',
      number: '1800551800',
      display: '1800 55 1800',
      coverage: 'All States & Cities',
    },
    {
      name: 'ReportCyber (ACSC)',
      desc: 'Report online scams, hacking, and cyber abuse.',
      number: '1300292371',
      display: '1300 292 371',
      coverage: 'Nationwide',
    },
    {
      name: 'Emergency Services',
      desc: 'Immediate police or physical danger.',
      number: '000',
      coverage: 'Nationwide',
    },
  ],
  'Global / Other': [
    {
      name: 'Child Helpline International',
      desc: 'Find your local free youth helpline in 140+ countries (childhelplineinternational.org).',
      number: '112',
      display: 'Local 112 / 911',
      coverage: 'Worldwide',
    },
    {
      name: 'Take It Down (NCMEC)',
      desc: 'Free global service to help remove or stop the online sharing of private images.',
      number: '',
      display: 'takeitdown.ncmec.org',
      coverage: 'Worldwide',
    },
  ],
};

export default function HelpPage() {
  const [country, setCountry] = useState('Pakistan');
  const [city, setCity] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [locationNote, setLocationNote] = useState('');

  const detectLocation = async () => {
    setDetecting(true);
    setLocationNote('');
    try {
      const res = await fetch('https://ipapi.co/json/');
      const data = await res.json();
      if (data?.country_name) {
        const match = Object.keys(HELPLINES_DB).find(
          (k) => k.toLowerCase() === data.country_name.toLowerCase()
        );
        setCountry(match || 'Global / Other');
        if (data.city) setCity(data.city);
        setLocationNote(`Detected: ${data.city ? `${data.city}, ` : ''}${data.country_name}`);
      } else {
        setLocationNote('Could not auto-detect. Please select your country manually.');
      }
    } catch {
      setLocationNote('Auto-detect unavailable. Please select your country manually.');
    } finally {
      setDetecting(false);
    }
  };

  useEffect(() => {
    detectLocation();
  }, []);

  const list = HELPLINES_DB[country] || HELPLINES_DB['Global / Other'];

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">Verified Helplines</h1>
        <p className="text-sm text-slate-600">
          Free, official support numbers filtered by your country and city.
        </p>
      </div>

      {/* Location Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {Object.keys(HELPLINES_DB).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Your City (Optional)
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Hyderabad, London, New York"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <button
          onClick={detectLocation}
          disabled={detecting}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition disabled:opacity-50"
        >
          {detecting ? 'Detecting...' : 'Auto-Detect Location'}
        </button>

        {locationNote && (
          <p className="w-full text-xs font-medium text-teal-700">{locationNote}</p>
        )}
      </div>

      {/* Helplines List */}
      <div className="space-y-4">
        {list.map((item) => (
          <div
            key={item.name}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-xl">
              <h2 className="font-bold text-slate-900 text-base">
                {item.name} ({country})
              </h2>
              <p className="text-sm text-slate-600">{item.desc}</p>
              <p className="text-xs text-slate-400">
                Coverage: {city ? `${city} & ` : ''}
                {item.coverage}
              </p>
            </div>

            {item.number ? (
              <a
                href={`tel:${item.number}`}
                className="px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 font-bold text-sm transition shrink-0"
              >
                Call {item.display || item.number}
              </a>
            ) : (
              <span className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs shrink-0">
                {item.display}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Immediate Safety Checklist */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-900 text-base">Immediate Safety Checklist</h3>
        <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
          <li>Do not pay money, send gift cards, or share OTP codes.</li>
          <li>Take clear screenshots of chats, profiles, and threats before blocking.</li>
          <li>Never agree to meet an online stranger in person alone.</li>
          <li>Report the incident anonymously on Aegis Haven or call your local helpline above.</li>
        </ul>
      </div>
    </div>
  );
}