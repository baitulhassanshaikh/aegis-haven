import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Send, Trash2, ShieldCheck, Sparkles, ArrowRight, Lock } from 'lucide-react';
import { loadChat, saveChat, clearChat } from '../lib/storage';

const QUICK_PROMPTS = [
  'Someone online is threatening to leak my photos',
  'Kisi ne mujh se OTP code maanga hai',
  'A stranger wants to meet me in person',
  'I accidentally shared my phone number',
];

export default function CompanionPage() {
  const [messages, setMessages] = useState(loadChat);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    saveChat(messages);
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendText = async (rawText) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const updated = [...messages, { role: 'user', text }];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: updated }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error(data.error || 'Unable to connect');
      setMessages([...updated, { role: 'assistant', text: data.reply }]);
    } catch {
      setMessages([
        ...updated,
        {
          role: 'assistant',
          text: 'Server se connection nahi ho saka (Vercel par deploy kar ke `GEMINI_API_KEY` set karein). Agar immediate madad chahiye to Helplines page dekhein.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 pb-24 md:pb-10">
      <div className="max-w-4xl mx-auto px-4 pt-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-950 text-teal-400 flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
                AI Safety Companion
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Private
                </span>
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Lock className="w-3 h-3 text-teal-600" /> Stored only on your device • English, Roman Urdu & Urdu
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              clearChat();
              setMessages(loadChat());
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2 mb-4">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              onClick={() => sendText(q)}
              className="text-xs px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 text-slate-700 hover:border-teal-400 hover:text-teal-700 hover:bg-teal-50/40 transition cursor-pointer shadow-2xs"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Container */}
        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm flex flex-col h-[60vh] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex items-end gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <img
                    src="/logo.png"
                    alt="Aegis"
                    className="w-7 h-7 rounded-lg object-contain bg-slate-50 p-0.5 border border-slate-200 shrink-0"
                  />
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-slate-950 text-white rounded-br-sm shadow-xs'
                      : 'bg-slate-50 text-slate-800 rounded-bl-sm border border-slate-200/80'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 pl-9">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" />
                Thinking calmly...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendText(input);
            }}
            className="p-3.5 bg-slate-50/80 border-t border-slate-200/80 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write what happened (English, Roman Urdu, or Urdu)..."
              className="flex-1 px-4 py-3 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 text-white hover:opacity-95 disabled:opacity-40 transition cursor-pointer shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Escalation Banner */}
        <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
            <span>Need a safety officer to review this privately without sharing your name?</span>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 shrink-0"
          >
            File Anonymous Report <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}