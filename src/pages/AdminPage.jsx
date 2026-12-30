import { useState, useEffect, useRef } from 'react';
import {
  KeyRound,
  ShieldCheck,
  MapPin,
  Clock,
  AlertTriangle,
  User,
  MessageSquare,
  Send,
  ImagePlus,
  CheckCheck,
  X,
} from 'lucide-react';
import {
  supabase,
  fetchAllCases,
  updateCaseStatus,
  fetchMessages,
  sendCaseMessage,
  compressImage,
} from '../lib/supabase';

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [reports, setReports] = useState([]);
  const [activeCaseId, setActiveCaseId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [pendingImg, setPendingImg] = useState(null);
  const fileRef = useRef(null);
  const endRef = useRef(null);

  // Live cases list
  useEffect(() => {
    if (!unlocked) return;
    fetchAllCases().then(setReports).catch(() => {});

    const channel = supabase
      .channel('admin-cases')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cases' }, () => {
        fetchAllCases().then(setReports).catch(() => {});
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [unlocked]);

  // Live messages for selected case
  useEffect(() => {
    if (!activeCaseId) return;
    fetchMessages(activeCaseId).then(setMessages).catch(() => {});

    const channel = supabase
      .channel(`admin-chat-${activeCaseId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'case_messages', filter: `case_id=eq.${activeCaseId}` },
        (payload) => {
          setMessages((prev) => (prev.some((m) => m.id === payload.new.id) ? prev : [...prev, payload.new]));
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [activeCaseId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const login = (e) => {
    e.preventDefault();
    if (pass === 'aegis2026') {
      setUnlocked(true);
      setError('');
    } else {
      setError('Invalid access key.');
    }
  };

  const handlePickImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingImg(await compressImage(file));
    e.target.value = '';
  };

  const sendOfficerReply = async (e) => {
    e.preventDefault();
    if ((!replyText.trim() && !pendingImg) || !activeCaseId) return;
    await sendCaseMessage(activeCaseId, 'officer', replyText, pendingImg);
    setReplyText('');
    setPendingImg(null);
  };

  if (!unlocked) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 flex items-center justify-center px-4 pb-20">
        <form onSubmit={login} className="max-w-sm w-full bg-white border border-slate-200 rounded-2xl p-7 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-slate-950 text-teal-400 flex items-center justify-center mb-4">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-950 mb-1">Officer Portal</h1>
          <p className="text-xs text-slate-500 mb-5">Authorized safety personnel only.</p>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Enter access password" className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 mb-2" />
          {error && <p className="text-xs text-rose-600 mb-2">{error}</p>}
          <button type="submit" className="w-full mt-2 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer">
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 py-8 px-4 pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-teal-600" />
            Live Officer Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{reports.length} live case(s) in database</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* Left: Cases List */}
          <div className="lg:col-span-5 space-y-3 max-h-[75vh] overflow-y-auto pr-1">
            {reports.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-sm text-slate-500">
                No reports yet.
              </div>
            ) : (
              reports.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setActiveCaseId(r.id)}
                  className={`bg-white border rounded-2xl p-4 cursor-pointer transition ${
                    activeCaseId === r.id ? 'border-teal-500 ring-2 ring-teal-500/15' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-950 text-teal-400">{r.id}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${r.severity === 'HIGH RISK' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                        <AlertTriangle className="w-2.5 h-2.5" /> {r.severity}
                      </span>
                    </div>
                    <select
                      value={r.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => updateCaseStatus(r.id, e.target.value)}
                      className="text-[11px] font-semibold border border-slate-300 rounded-lg px-2 py-1 bg-slate-50"
                    >
                      <option>New</option>
                      <option>Reviewing</option>
                      <option>Resolved</option>
                    </select>
                  </div>

                  <p className="text-xs font-semibold text-slate-700 mb-1">{r.category}</p>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-2.5">{r.summary}</p>

                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
                    <span className="inline-flex items-center gap-1"><User className="w-3 h-3" /> {r.name} (Age {r.age})</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {r.city}, {r.country}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right: Live WhatsApp-Style Chat Panel */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[75vh]">
            {!activeCaseId ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-sm p-8 text-center">
                <MessageSquare className="w-10 h-10 mb-2 opacity-40" />
                Select a case on the left to open live chat.
              </div>
            ) : (
              <>
                <div className="bg-teal-700 text-white px-4 py-3 flex items-center justify-between">
                  <div className="font-bold text-sm">Live Chat • {activeCaseId}</div>
                  <span className="text-[11px] text-teal-100">Realtime connected</span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#efeae2]">
                  {messages.map((m) => {
                    const isOfficer = m.sender === 'officer';
                    const time = new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return (
                      <div key={m.id} className={`flex ${isOfficer ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[78%] rounded-xl px-3 py-2 shadow-xs text-sm ${isOfficer ? 'bg-[#d9fdd3] text-slate-900 rounded-tr-none' : 'bg-white text-slate-900 rounded-tl-none'}`}>
                          {m.image_data && (
                            <a href={m.image_data} target="_blank" rel="noreferrer">
                              <img src={m.image_data} alt="Attachment" className="rounded-lg max-h-60 object-cover mb-1.5 border border-black/10" />
                            </a>
                          )}
                          {m.text && <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>}
                          <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-500">
                            <span>{time}</span>
                            {isOfficer && <CheckCheck className="w-3.5 h-3.5 text-sky-500" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={endRef} />
                </div>

                {pendingImg && (
                  <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-center gap-3">
                    <img src={pendingImg} alt="Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-300" />
                    <span className="text-xs text-slate-600 flex-1">Image ready</span>
                    <button onClick={() => setPendingImg(null)} className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer"><X className="w-4 h-4" /></button>
                  </div>
                )}

                <form onSubmit={sendOfficerReply} className="p-3 bg-[#f0f2f5] border-t border-slate-200 flex items-center gap-2">
                  <input ref={fileRef} type="file" accept="image/*" onChange={handlePickImage} className="hidden" />
                  <button type="button" onClick={() => fileRef.current?.click()} className="p-2.5 rounded-full bg-white text-slate-600 hover:text-teal-700 border border-slate-200 cursor-pointer">
                    <ImagePlus className="w-5 h-5" />
                  </button>
                  <input type="text" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Type officer reply..." className="flex-1 px-4 py-2.5 text-sm rounded-full border border-slate-300 bg-white focus:outline-none focus:border-teal-600" />
                  <button type="submit" className="p-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white cursor-pointer">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}