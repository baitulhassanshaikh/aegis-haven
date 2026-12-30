import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const CHAT_STORAGE_KEY = 'aegis_ai_chat_history_v1';

const WELCOME_MSG = {
  role: 'assistant',
  content:
    "Hi, I'm your Aegis Haven AI Safety Companion. Everything here stays private on your device. Tell me what happened — in English or any language you're comfortable with.",
};

const QUICK_PROMPTS = [
  'I accidentally shared my phone number',
  'Someone is asking for my OTP code',
  'Someone is threatening or blackmailing me',
  'How does Aegis Haven protect my privacy?',
];

export default function CompanionPage() {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    }
    return [WELCOME_MSG];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-save chat history on device
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const updatedMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      // Exclude initial welcome message if needed, send full recent history for memory
      const historyPayload = updatedMessages
        .filter((m, idx) => !(idx === 0 && m.role === 'assistant'))
        .slice(-20);

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: historyPayload }),
      });

      const data = await res.json();

      if (res.ok && (data.reply || data.text)) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: data.reply || data.text },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              'I could not connect to the AI server right now. Please try again in a moment, or check the Helplines page for immediate support.',
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Network connection error. Please check your internet and try again, or visit the Helplines page if you need urgent help.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    if (window.confirm('Clear your entire AI chat history from this device?')) {
      localStorage.removeItem(CHAT_STORAGE_KEY);
      setMessages([WELCOME_MSG]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Aegis AI" className="w-9 h-9 rounded-xl" />
          <div>
            <h1 className="font-extrabold text-slate-900 text-base">
              AI Safety Companion
            </h1>
            <p className="text-xs text-slate-500">
              On-device memory • Replies in English or your own language
            </p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold transition"
        >
          Clear Chat
        </button>
      </div>

      {/* Chat Box */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={idx}
                className={`flex items-start gap-2.5 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <img
                    src="/logo.png"
                    alt="AI"
                    className="w-7 h-7 rounded-full border border-slate-200 shrink-0 mt-0.5"
                  />
                )}
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-tr-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-2.5">
              <img
                src="/logo.png"
                alt="AI"
                className="w-7 h-7 rounded-full border border-slate-200 shrink-0"
              />
              <div className="px-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 shadow-sm">
                Thinking...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Prompts (shown when chat is fresh) */}
        {messages.length <= 1 && (
          <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-3 py-1.5 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-medium border border-teal-200 transition"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 bg-white border-t border-slate-200 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write what happened (English, Roman Urdu, Urdu, or any language)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:border-teal-600 focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition disabled:opacity-40"
          >
            Send
          </button>
        </form>
      </div>

      {/* Bottom Escalation Banner */}
      <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-600">
          Need a safety officer to review this privately without sharing your name or email?
        </p>
        <Link
          to="/report"
          className="text-xs font-bold text-teal-700 hover:text-teal-800 hover:underline"
        >
          File Anonymous Report →
        </Link>
      </div>
    </div>
  );
}